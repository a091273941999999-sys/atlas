// 從 Google 試算表「公開」分頁發布的 CSV 讀地點。
// 環境變數 SHEET_CSV_URL 有設定時才會用；沒設定就用 src/content/places/ 裡的 .md 檔。
import type { Loader } from 'astro/loaders';
import { STATUS, ACCESS } from './meta';

const statusKey = Object.fromEntries(Object.entries(STATUS).map(([k, v]) => [v.label, k]));
const accessKey = Object.fromEntries(Object.entries(ACCESS).map(([k, v]) => [v, k]));

/** 簡單的 CSV 解析（支援引號、逗號和換行） */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') q = false;
      else cell += c;
    } else if (c === '"') q = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += c;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter((r) => r.some((x) => x.trim()));
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** 說明欄 → HTML：空行分段、「## 」小標題、「- 」清單 */
export function renderText(text: string) {
  return text.trim().split(/\n\s*\n/).map((block) => {
    const lines = block.split('\n');
    if (lines.every((l) => /^\s*-\s+/.test(l))) return `<ul>${lines.map((l) => `<li>${esc(l.replace(/^\s*-\s+/, ''))}</li>`).join('')}</ul>`;
    return lines.map((l) => {
      if (/^##\s+/.test(l)) return `<h2>${esc(l.replace(/^##\s+/, ''))}</h2>`;
      if (/^\s*-\s+/.test(l)) return `<ul><li>${esc(l.replace(/^\s*-\s+/, ''))}</li></ul>`;
      return `<p>${esc(l)}</p>`;
    }).join('');
  }).join('');
}

const yes = (v: string) => /^(true|是|1|v|✓)$/i.test(v.trim());
const lines = (v: string) => v.split(/\n+/).map((s) => s.trim()).filter(Boolean);

export function sheetLoader(url: string): Loader {
  return {
    name: 'google-sheet',
    async load({ store, parseData, logger }) {
      logger.info(`讀取試算表 ${url}`);
      const res = await fetch(url);
      if (!res.ok) throw new Error(`讀取試算表失敗：HTTP ${res.status}`);
      const [head, ...rows] = parseCsv(await res.text());
      const ix = (name: string) => head.indexOf(name);
      store.clear();
      let n = 0;
      for (const r of rows) {
        const g = (name: string) => (r[ix(name)] ?? '').trim();
        const id = g('代號');
        const lat = parseFloat(g('緯度')), lng = parseFloat(g('經度'));
        if (!id || !g('名稱') || Number.isNaN(lat) || Number.isNaN(lng)) continue;
        const desc = g('說明');
        const summary = g('簡介') || desc.split('\n')[0] || `${g('縣市')}${g('鄉鎮區')}的${g('狀態')}地點。`;
        const data = await parseData({
          id,
          data: {
            title: g('名稱'),
            aka: g('原始名稱') && g('原始名稱') !== g('名稱') ? [g('原始名稱')] : [],
            status: statusKey[g('狀態')] ?? 'unknown',
            region: g('縣市') || '未分區',
            district: g('鄉鎮區') || '未分區',
            coords: [lat, lng],
            coordsApprox: yes(g('座標大約')),
            access: accessKey[g('能否進入')] ?? 'unknown',
            themes: g('主題').split(/[、,，]/).map((s) => s.trim()).filter(Boolean),
            summary,
            // 試算表日期有時會變成序號（例如 46376），換回日期
            recorded: /^\d{5}$/.test(g('記錄日期'))
              ? new Date(Date.UTC(1899, 11, 30) + Number(g('記錄日期')) * 86400000).toISOString().slice(0, 10)
              : g('記錄日期') || '2026-12-20',
            hazard: yes(g('危險提醒')),
            cover: g('封面照片') || undefined,
            photos: lines(g('照片')).map((src) => ({ src })),
            links: lines(g('連結')).filter((u) => /^https?:\/\//.test(u)).map((u) => ({ title: new URL(u).hostname.replace(/^www\./, ''), url: u })),
          },
        });
        store.set({ id, data, rendered: { html: desc && desc !== summary ? renderText(desc) : '' } });
        n++;
      }
      logger.info(`載入 ${n} 個公開地點`);
    },
  };
}

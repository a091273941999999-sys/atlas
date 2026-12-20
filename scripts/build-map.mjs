// 把 taiwan-atlas 的鄉鎮市區界線轉成 GeoJSON，放進 public/。
// 地圖沒有網路圖磚時（或在預覽裡）也看得到台灣與各區的輪廓。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { feature } from 'topojson-client';

const topo = JSON.parse(readFileSync(new URL('../node_modules/taiwan-atlas/towns-10t.json', import.meta.url)));
const geo = feature(topo, topo.objects.towns);
for (const f of geo.features) f.properties = { n: f.properties.TOWNNAME };
// 座標取到小數點後 4 位（約 10 公尺），檔案小很多
const round = (c) => (typeof c[0] === 'number' ? [+c[0].toFixed(4), +c[1].toFixed(4)] : c.map(round));
for (const f of geo.features) f.geometry.coordinates = round(f.geometry.coordinates);

mkdirSync(new URL('../public/', import.meta.url), { recursive: true });
writeFileSync(new URL('../public/taiwan.json', import.meta.url), JSON.stringify(geo));
console.log('taiwan.json written,', geo.features.length, 'districts');

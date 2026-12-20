import { getCollection, type CollectionEntry } from 'astro:content';
import { STATUS } from './meta';

export type Place = CollectionEntry<'places'>;

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** 加上網站的 base 路徑 */
export const u = (path = '/') => base + (path.startsWith('/') ? path : '/' + path);

export const placeUrl = (p: Place) => u(`/places/${p.id}/`);
export const regionUrl = (region: string) => u(`/regions/${encodeURIComponent(region)}/`);
export const themeUrl = (theme: string) => u(`/themes/${encodeURIComponent(theme)}/`);
export const statusOf = (p: Place) => STATUS[p.data.status];

export async function allPlaces() {
  const list = await getCollection('places');
  return list.sort((a, b) => b.data.recorded.valueOf() - a.data.recorded.valueOf());
}

/** 兩點距離（公里） */
export function distanceKm([la1, lo1]: [number, number], [la2, lo2]: [number, number]) {
  const r = Math.PI / 180;
  const a = Math.sin(((la2 - la1) * r) / 2) ** 2 + Math.cos(la1 * r) * Math.cos(la2 * r) * Math.sin(((lo2 - lo1) * r) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(a));
}

export const fmtKm = (km: number) => (km < 1 ? `${Math.round(km * 1000)} 公尺` : `${km.toFixed(1)} 公里`);
export const fmtDate = (d: Date) => `${d.getFullYear()}/${d.getMonth() + 1}/${d.getDate()}`;
export const gmaps = ([la, lo]: [number, number]) => `https://www.google.com/maps/search/?api=1&query=${la},${lo}`;

/** 給地圖用的精簡資料 */
export const markerData = (list: Place[]) =>
  list.map((p) => ({
    t: p.data.title,
    c: p.data.coords,
    a: p.data.coordsApprox,
    s: statusOf(p).label,
    k: statusOf(p).color,
    d: `${p.data.region} ${p.data.district}`,
    h: placeUrl(p),
  }));

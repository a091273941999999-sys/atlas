import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';
import { STATUS, ACCESS } from './lib/meta';
import { sheetLoader } from './lib/sheet-loader';

const places = defineCollection({
  // 有設定 SHEET_CSV_URL 就從 Google 試算表讀，否則用 src/content/places/ 的 .md 檔
  loader: process.env.SHEET_CSV_URL
    ? sheetLoader(process.env.SHEET_CSV_URL)
    : glob({ pattern: '**/*.md', base: './src/content/places' }),
  schema: z.object({
    title: z.string(),
    aka: z.array(z.string()).default([]),
    status: z.enum(Object.keys(STATUS) as [string, ...string[]]),
    region: z.string(), // 縣市
    district: z.string(), // 鄉鎮市區
    coords: z.tuple([z.number(), z.number()]), // [緯度, 經度]
    coordsApprox: z.boolean().default(false), // 座標只是大概位置
    address: z.string().optional(),
    built: z.string().optional(),
    closed: z.string().optional(),
    access: z.enum(Object.keys(ACCESS) as [string, ...string[]]).default('unknown'),
    themes: z.array(z.string()).default([]),
    summary: z.string(),
    recorded: z.coerce.date(),
    hazard: z.boolean().default(false),
    cover: z.string().optional(),
    photos: z.array(z.object({ src: z.string(), caption: z.string().optional() })).default([]),
    links: z.array(z.object({ title: z.string(), url: z.string().url() })).default([]),
  }),
});

export const collections = { places };

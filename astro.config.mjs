import { defineConfig } from 'astro/config';

// 部署到 GitHub Pages 時：
//   SITE_URL  例如 https://a091273941999999-sys.github.io
//   BASE_PATH 例如 /atlas （專案名稱）；用自己的網域就留空
export default defineConfig({
  site: process.env.SITE_URL || 'https://example.github.io',
  base: process.env.BASE_PATH || '/',
  trailingSlash: 'always',
  build: { assets: 'assets' },
});

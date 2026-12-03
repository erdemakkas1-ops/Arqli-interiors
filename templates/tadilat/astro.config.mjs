// @ts-check
import { defineConfig } from 'astro/config';

// The same site deploys twice: Vercel at the domain root, GitHub Pages under /tadilat/.
// The Pages workflow sets DEPLOY_TARGET=github-pages. When a domain is bought, update `site` and PRIMARY in src/url.ts.
const pages = process.env.DEPLOY_TARGET === 'github-pages';

export default defineConfig({
  site: pages ? 'https://example.invalid' : 'https://example.invalid',
  base: pages ? '/tadilat' : '/',
});

import { defineConfig } from 'astro/config';

// Nama pemilik dan repositori diisi otomatis oleh GitHub Actions
const [owner, repo] = (process.env.GITHUB_REPOSITORY ?? 'pemilik/kitsu-wiki').split('/');

export default defineConfig({
  site: `https://${owner}.github.io`,
  base: `/${repo}`,
});

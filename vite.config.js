import { defineConfig, loadEnv } from 'vite'

const domTests = 'src/{app,i18n,domains/editor,domains/renderer}/**/*.test.ts'

export default defineConfig(({ mode }) => {
  const { VITE_SITE_URL } = loadEnv(mode, process.cwd())
  const { VERCEL_PROJECT_PRODUCTION_URL, CF_PAGES_URL, URL: netlifyUrl } = process.env
  const site = VITE_SITE_URL || (VERCEL_PROJECT_PRODUCTION_URL && 'https://' + VERCEL_PROJECT_PRODUCTION_URL)
    || CF_PAGES_URL || (process.env.NETLIFY && netlifyUrl)
  return {
    test: {
      projects: [
        { extends: true, test: { name: 'dom', environment: 'jsdom', include: [domTests] } },
        { extends: true, test: { name: 'node', environment: 'node', include: ['src/**/*.test.ts'], exclude: [domTests] } },
      ],
    },
    plugins: [{
      name: 'social-image-url',
      transformIndexHtml(html) {
        if (!site) return html
        const image = new URL('/social.png', site)
        return html.replaceAll('content="/social.png"', 'content="' + image.href + '"')
      },
    }],
  }
})

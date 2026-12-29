import { readdirSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig(({ mode, command }) => {
  // Link previews need absolute URLs. Vercel names the project's production
  // host at build time: the *.vercel.app one until a custom domain is attached,
  // then the custom domain, from the next deploy on.
  const host = loadEnv(mode, '.', 'VERCEL_').VERCEL_PROJECT_PRODUCTION_URL
  const siteUrl = host ? `https://${host}` : 'http://localhost:5173'

  // which optional files exist, so the site never asks for one that does not
  const publicFiles =
    command === 'build'
      ? readdirSync('public', { recursive: true, encoding: 'utf8' }).map(
          (f) => '/' + f.replace(/\\/g, '/'),
        )
      : null

  return {
    define: {
      __PUBLIC_FILES__: JSON.stringify(publicFiles),
      __ON_VERCEL__: JSON.stringify(!!process.env.VERCEL),
    },
    plugins: [
      react(),
      {
        name: 'site-url',
        transformIndexHtml: {
          order: 'pre',
          handler: (html) => html.replace(/__SITE_URL__/g, siteUrl),
        },
      },
    ],
  }
})

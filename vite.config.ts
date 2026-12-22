import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

// connect-src 'none': the browser itself refuses any outgoing request,
// so a pasted message can never leave the device.
const csp = [
  "default-src 'self'", "script-src 'self'", "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:", "font-src 'self'", "connect-src 'none'",
  "form-action 'none'", "base-uri 'none'", "object-src 'none'",
].join('; ')

const cspPlugin: Plugin = {
  name: 'csp',
  apply: 'build',
  transformIndexHtml: (_html, ctx) => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
    // The typeface is requested together with the page, so text does not change shape after loading.
    ...Object.keys(ctx.bundle ?? {}).filter((f) => f.endsWith('.woff2')).map((f) => (
      { tag: 'link', attrs: { rel: 'preload', href: './' + f, as: 'font', type: 'font/woff2', crossorigin: true }, injectTo: 'head' as const })),
  ],
}

export default defineConfig({
  base: './',
  plugins: [react(), cspPlugin],
  build: { target: 'es2022', modulePreload: { polyfill: false }, chunkSizeWarningLimit: 700 },
})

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
  transformIndexHtml: () => [
    { tag: 'meta', attrs: { 'http-equiv': 'Content-Security-Policy', content: csp }, injectTo: 'head-prepend' },
  ],
}

export default defineConfig({
  base: './',
  plugins: [react(), cspPlugin],
  build: { target: 'es2022', modulePreload: { polyfill: false }, chunkSizeWarningLimit: 700 },
})

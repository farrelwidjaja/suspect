import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { test } from 'node:test'

const baca = (p: string) => readFileSync(new URL('../' + p, import.meta.url), 'utf8')
const ada = (p: string) => existsSync(new URL('../' + p, import.meta.url))

test('semua gambar yang dirujuk ada, dan semua berkas di public dipakai', () => {
  const html = baca('index.html'), utama = baca('src/main.tsx'), readme = baca('README.md')
  const publik = [...(html + utama).matchAll(/(?:src|href)="\.\/([\w.-]+\.(?:svg|png|jpg|webp))"/g), ...html.matchAll(/vercel\.app\/([\w.-]+\.(?:png|jpg))"/g)].map((m) => m[1])
  assert.ok(publik.length >= 5)
  for (const f of publik) assert.ok(ada('public/' + f), f)
  for (const f of readdirSync(new URL('../public', import.meta.url))) assert.ok(publik.includes(f), f + ' tidak dipakai')
  for (const m of readme.matchAll(/(?:\]\(|src=")((?:docs|public)\/[\w.-]+)/g)) assert.ok(ada(m[1]), m[1])
})

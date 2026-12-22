import test from 'node:test'
import assert from 'node:assert/strict'

const pasang = (penyimpanan: object) => Object.defineProperty(globalThis, 'localStorage', { value: penyimpanan, configurable: true })

/** Memuat ulang modul suara, seolah halamannya baru dibuka. */
let kunjungan = 0
const buka = () => import(`../src/lib/suara.ts?${kunjungan++}`) as Promise<typeof import('../src/lib/suara.ts')>

function kosong() {
  const isi = new Map<string, string>()
  return { getItem: (k: string) => isi.get(k) ?? null, setItem: (k: string, v: string) => { isi.set(k, v) } }
}

test('suara senyap untuk pengunjung baru', async () => {
  pasang(kosong())
  assert.equal((await buka()).suaraNyala(), false)
})

test('suara senyap kalau penyimpanan peramban diblokir', async () => {
  const tolak = () => { throw new Error('diblokir') }
  pasang({ getItem: tolak, setItem: tolak })
  assert.equal((await buka()).suaraNyala(), false)
})

test('pilihan suara pemain diingat pada kunjungan berikutnya', async () => {
  pasang(kosong())
  ;(await buka()).aturSuara(true)
  const kedua = await buka()
  assert.equal(kedua.suaraNyala(), true)
  kedua.aturSuara(false)
  assert.equal((await buka()).suaraNyala(), false)
})

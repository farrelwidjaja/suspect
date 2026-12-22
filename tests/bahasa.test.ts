import test from 'node:test'
import assert from 'node:assert/strict'
import { PANGKAT, POIN, SKENARIO, URUTAN_AKSI, pangkat } from '../src/data/skenario.ts'
import { INGGRIS } from '../src/data/skenario.en.ts'
import { KANAL, TIPS } from '../src/data/tips.ts'
import { TEKS } from '../src/data/teks.ts'
import { SKENARIO_INGGRIS, bacaBahasa, kiraDolar, rupiah } from '../src/lib/bahasa.ts'

const nomor = (pesan: string[]) => [...new Set([...pesan.join(' ').matchAll(/\[\[(\d+)\|/g)].map((m) => +m[1]))].sort()
const angkaRp = (t: string) => [...t.matchAll(/Rp([\d.,]*\d)/g)].map((m) => +m[1].replace(/[.,]/g, '')).sort((a, b) => a - b)

test('skenario Inggris lengkap dan sejajar dengan versi Indonesia', () => {
  assert.deepEqual(Object.keys(INGGRIS), SKENARIO.map((s) => s.id))
  SKENARIO.forEach((s, i) => {
    const e = SKENARIO_INGGRIS[i]
    assert.equal(e.pesan.length, s.pesan.length, s.id)
    assert.deepEqual(nomor(e.pesan), nomor(s.pesan), `${s.id}: tanda yang disorot`)
    assert.equal(e.tanda.length, s.tanda.length, s.id)
    assert.equal(!!e.latar, !!s.latar, s.id)
    for (const a of URUTAN_AKSI) {
      const p = s.pilihan[a], q = e.pilihan[a]
      assert.equal(q.level, p.level); assert.equal(!!q.label, !!p.label, `${s.id}/${a}`)
      assert.deepEqual(q.alur?.map((l) => [l.jenis, l.rugi]), p.alur?.map((l) => [l.jenis, l.rugi]), `${s.id}/${a}`)
      assert.equal(INGGRIS[s.id].pilihan[a].alur?.length, p.alur?.length, `${s.id}/${a}`)
      for (const l of q.alur ?? []) if (l.rugi) assert.equal(l.label, rupiah(l.rugi, 'en'), `${s.id}/${a}`)
    }
  })
})

test('jumlah rupiah di pesan sama pada kedua bahasa', () => {
  SKENARIO.forEach((s, i) => assert.deepEqual(angkaRp(SKENARIO_INGGRIS[i].pesan.join(' ')), angkaRp(s.pesan.join(' ')), s.id))
})

test('tidak ada sisa bahasa Indonesia di versi Inggris', () => {
  const indo = /\b(?:yang|dan|untuk|dengan|kamu|anda|pesan|penipu|penipuan|tidak|uang|nomor|rekening|kirim|sudah|dari|bisa|kalau|lapor|skor|kembali|pukul)\b/i
  const cek = (x: unknown, jalan: string): void => {
    if (typeof x === 'function') { cek(String((x as (...a: unknown[]) => string)(2, 3, 4)), jalan); return }
    if (typeof x === 'string') { assert.doesNotMatch(x.replace(/\b[a-z0-9-]+\.(?:contoh|id)\S*/g, ''), indo, jalan); return }
    if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) cek(v, `${jalan}.${k}`)
  }
  cek(TEKS.en, 'teks'); cek(INGGRIS, 'skenario'); cek(TIPS.en, 'tips'); cek(KANAL.map((k) => [k.en.kapan, k.en.isi]), 'kanal')
})

test('tautan dan nomor di versi Inggris tetap fiktif', () => {
  const izin = /^(?:cekrekening\.id|aduannomor\.id)$/
  for (const m of JSON.stringify(INGGRIS).matchAll(/\b[a-z0-9-]+\.(?:com|id|net|xyz|contoh|co|ly)\b/g)) assert.ok(m[0].endsWith('.contoh') || izin.test(m[0]), m[0])
  for (const m of JSON.stringify(INGGRIS).matchAll(/(?:\+62|\b08)[\dx -]+/g)) assert.match(m[0], /xx/, m[0])
})

test('angka dampak persis sama pada kedua bahasa', () => {
  assert.deepEqual(TEKS.id.beranda.dampak.map((x) => x[0]), ['373.129', 'Rp8,2 triliun', 'Rp389,3 miliar'])
  assert.deepEqual(TEKS.en.beranda.dampak.map((x) => x[0]), ['373,129', 'Rp8.2 trillion', 'Rp389.3 billion'])
  assert.match(TEKS.id.beranda.dampak[2][1], /4,76 persen/); assert.match(TEKS.en.beranda.dampak[2][1], /4\.76 percent/)
})

test('pembaruan November 2026 memuat angka dan periodenya, tanpa persentase baru', () => {
  assert.match(TEKS.id.beranda.dampakBaru, /30 November 2026.*780\.706.*Rp950,98 miliar/); assert.match(TEKS.en.beranda.dampakBaru, /30 November 2026.*780,706.*Rp950\.98 billion/)
  assert.match(TEKS.id.beranda.dampakBeda, /jangan dibaca sebagai tren/); assert.match(TEKS.en.beranda.dampakBeda, /not be read as a trend/)
  assert.doesNotMatch(TEKS.id.beranda.dampakBaru + TEKS.en.beranda.dampakBaru, /persen|percent|%/)
})

test('dolar selalu disebut perkiraan dengan kurs dan tanggalnya', () => {
  for (const t of [TEKS.en.beranda.kurs, kiraDolar(7897000)]) assert.match(t, /our estimate.*US\$\d+.*Rp18,400 per US dollar on 22 December 2026/i)
  assert.doesNotMatch(JSON.stringify(TEKS.id), /US\$|dolar/i)
})

test('tidak ada label yang menjanjikan kebal', () => {
  assert.doesNotMatch(JSON.stringify(TEKS), /kebal|scam-?proof/i)
})

test('alasan batas tingkat sesuai dengan hitungan skornya', () => {
  const n = SKENARIO.length, terbaik = (tertipu: number) => Math.round(((n - tertipu) * POIN.aman / (n * POIN.aman)) * 100)
  for (const p of PANGKAT) if (p.maksTertipu) { assert.ok(terbaik(p.maksTertipu) >= p.mulai, p.id); assert.ok(terbaik(p.maksTertipu + 1) < p.mulai, p.id) }
})

test('tingkat kewaspadaan', () => {
  assert.deepEqual([0, 49, 50, 69, 70, 89, 90, 100].map(pangkat), ['pemula', 'pemula', 'hampir', 'hampir', 'waspada', 'waspada', 'sangat', 'sangat'])
})

test('bahasa dari tautan diingat untuk kunjungan berikutnya ke alamat polos', () => {
  const simpanan = new Map<string, string>(), g = globalThis as Record<string, unknown>
  const buka = (search: string) => { g.location = { search }; return bacaBahasa() }
  const simpan = Object.getOwnPropertyDescriptor(g, 'localStorage')
  Object.defineProperty(g, 'localStorage', { configurable: true, value: { getItem: (k: string) => simpanan.get(k) ?? null, setItem: (k: string, v: string) => simpanan.set(k, v) } })
  try {
    assert.equal(buka(''), 'id')
    assert.equal(buka('?lang=en'), 'en'); assert.equal(buka(''), 'en')
    assert.equal(buka('?lang=fr'), 'en')
    assert.equal(buka('?lang=id'), 'id'); assert.equal(buka(''), 'id')
    Object.defineProperty(g, 'localStorage', { configurable: true, get() { throw new Error('diblokir') } })
    assert.equal(buka('?lang=en'), 'en'); assert.equal(buka(''), 'id')
  } finally {
    delete g.location
    if (simpan) Object.defineProperty(g, 'localStorage', simpan); else delete g.localStorage
  }
})

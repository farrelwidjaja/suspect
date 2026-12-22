import test from 'node:test'
import assert from 'node:assert/strict'
import { UJI_TAUTAN } from '../src/data/ai.ts'
import { CONTOH_TAUTAN } from '../src/data/contoh.ts'
import { MEREK } from '../src/data/domain.ts'
import { TEKS } from '../src/data/teks.ts'
import { BOBOT, jarak, periksaTautan, type IdTanda } from '../src/lib/tautan.ts'
import { ANEH, DI_LUAR_DAFTAR, RESMI, TIRUAN } from './set-tautan.ts'
import { jumlah, ukur } from './ukur-tautan.ts'

const lihat = (t: string) => { const h = periksaTautan(t); assert.equal(h.jenis, 'tautan', t); return h as Extract<typeof h, { jenis: 'tautan' }> }

test('angka uji tautan yang ditampilkan sama dengan hitungan ulang', () => {
  assert.ok(RESMI.length >= 30 && TIRUAN.length >= 30)
  const r = jumlah(ukur(RESMI)), l = jumlah(ukur(DI_LUAR_DAFTAR)), t = jumlah(ukur(TIRUAN))
  assert.deepEqual(UJI_TAUTAN, { resmi: r.dari, resmiRendah: r.rendah, tiruan: t.dari, tiruanTinggi: t.tinggi, tiruanSedang: t.sedang, tiruanRendah: t.rendah, luar: l.dari, luarTinggi: l.tinggi, luarSedang: l.sedang, domain: MEREK.flatMap((m) => m.domain).length })
})
test('masukan aneh tidak pernah menimbulkan galat dan selesai dengan cepat', () => {
  for (const t of ANEH) { const a = performance.now(); periksaTautan(t); assert.ok(performance.now() - a < 200, JSON.stringify(t).slice(0, 40)) }
  assert.equal(periksaTautan('').jenis, 'kosong')
  for (const t of ['halo apa kabar', 'https://', 'bca', 'mailto:halo@bca.co.id']) assert.equal(periksaTautan(t).jenis, 'bukan', t)
})
test('huruf besar, tanpa https, dan teks di sekitarnya tidak mengubah hasil', () => {
  for (const t of ['https://www.bca.co.id/', 'HTTPS://WWW.BCA.CO.ID/', 'bca.co.id', 'Coba buka https://www.bca.co.id/ ya.']) { const h = lihat(t); assert.equal(h.resmi, 'BCA', t); assert.equal(h.tingkat, 'rendah', t) }
})
test('pemilik situs dibaca dari domain utamanya, bukan dari tulisan di depannya', () => {
  assert.equal(lihat('https://bca.co.id.masuk-aman.contoh/login').domain, 'masuk-aman.contoh')
  assert.equal(lihat('https://www.bca.co.id@masuk-aman.contoh/').domain, 'masuk-aman.contoh')
  assert.equal(lihat('https://ibu.toko.co.id/a').domain, 'toko.co.id')
  for (const m of MEREK) for (const d of m.domain) { const h = lihat(`https://www.${d}/`); assert.equal(h.resmi, m.nama, d); assert.equal(h.tingkat, 'rendah', d) }
})
test('bagian alamat disusun ulang persis seperti yang ditempel', () => {
  for (const [t] of [...RESMI, ...TIRUAN]) { const a = t.replaceAll('[.]', '.'); assert.equal(lihat(t).bagian.map((b) => b.teks).join('').toLowerCase(), a.toLowerCase(), t) }
})
test('setiap tanda punya penjelasan di kedua bahasa, dan contohnya sesuai namanya', () => {
  for (const id of Object.keys(BOBOT) as IdTanda[]) for (const b of ['id', 'en'] as const) { const k = TEKS[b].tautan.tanda[id]({ apa: 'x.contoh', merek: 'BCA', resmi: 'bca.co.id' }); assert.ok(k.judul && k.isi && !/undefined/.test(k.judul + k.isi), id) }
  assert.deepEqual(CONTOH_TAUTAN.map((t) => lihat(t).tingkat), ['rendah', 'tinggi', 'sedang'])
})
test('tautan tiruan di set uji tidak bisa dibuka', () => {
  for (const [t] of TIRUAN) assert.ok(/\.contoh(?:[:/]|$)/.test(t.split('/')[2] + '/') || /\[\.\]/.test(t) || /192\.0\.2|203\.0\.113|198\.51\.100/.test(t) || t.includes('fiktifsuspect'), t)
})
test('jarak ejaan menghitung huruf tertukar sebagai satu', () => { assert.equal(jarak('tokopedia', 'tokopeida'), 1); assert.equal(jarak('gopay', 'gopey'), 1) })

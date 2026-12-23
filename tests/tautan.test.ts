import test from 'node:test'
import assert from 'node:assert/strict'
import { UJI_TAUTAN } from '../src/data/ai.ts'
import { CONTOH_TAUTAN } from '../src/data/contoh.ts'
import { readFileSync } from 'node:fs'
import { BELUM_DIPERIKSA, JUMLAH_DIBUKA, JUMLAH_DOMAIN, JUMLAH_KANAL, MEREK } from '../src/data/domain.ts'
import { TEKS } from '../src/data/teks.ts'
import { BOBOT, bacaPuny, jarak, merekTanpaPembanding, periksaTautan, periksaTempelan, pratinjauPendek, type IdTanda } from '../src/lib/tautan.ts'
import { ANEH, ANEH_BARU, DI_LUAR_BARU, DI_LUAR_DAFTAR, PEMENDEK_BARU, RESMI, RESMI_BARU, TIRUAN, TIRUAN_BARU } from './set-tautan.ts'
import { jumlah, ukur } from './ukur-tautan.ts'

const lihat = (t: string) => { const h = periksaTautan(t); assert.equal(h.jenis, 'tautan', t); return h as Extract<typeof h, { jenis: 'tautan' }> }

const baca = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')

test('angka uji tautan yang ditampilkan sama dengan hitungan ulang', () => {
  const r = jumlah(ukur([...RESMI, ...RESMI_BARU])), l = jumlah(ukur(DI_LUAR_BARU)), t = jumlah(ukur(TIRUAN_BARU)), p = jumlah(ukur(PEMENDEK_BARU))
  assert.deepEqual(UJI_TAUTAN, { tiruan: t.dari, tiruanBahaya: t.bahaya, tiruanHati: t.hati, tiruanResmi: t.resmi, luar: l.dari, luarBahaya: l.bahaya, luarHati: l.hati, pendek: p.dari, pendekHati: p.hati, resmi: r.dari, resmiResmi: r.resmi })
})
test('tabel uji tautan di README sama dengan hitungan ulang', () => {
  const readme = baca('../README.md')
  for (const [nama, set] of [['Fake, new set', TIRUAN_BARU], ['Fake, phase 5 set', TIRUAN], ['Genuine, off the list, new set', DI_LUAR_BARU], ['Genuine, off the list, phase 5 set', DI_LUAR_DAFTAR], ['Short links', PEMENDEK_BARU], ['Official', [...RESMI, ...RESMI_BARU]]] as const) {
    const j = jumlah(ukur([...set])); assert.ok(readme.includes(`| ${nama} | ${j.dari} | ${j.resmi} | ${j.hati} | ${j.bahaya} |`), `${nama} ${JSON.stringify(j)}`)
  }
})
test('jumlah domain yang diperiksa sama persis di catatan, README, data, dan aplikasi', () => {
  const catatan = baca('../docs/domain-resmi.md'), readme = baca('../README.md')
  const tabel = [...catatan.matchAll(/^\| ([a-z0-9.-]+\.[a-z]+) \|/gm)].map((m) => m[1])
  const dibuka = MEREK.filter((m) => !m.kanal).flatMap((m) => m.domain), kanal = MEREK.filter((m) => m.kanal).flatMap((m) => m.domain)
  assert.deepEqual([...tabel].sort(), [...dibuka].sort())
  assert.equal(new Set([...dibuka, ...kanal]).size, JUMLAH_DOMAIN); assert.equal(JUMLAH_DIBUKA, tabel.length); assert.equal(JUMLAH_KANAL, 3)
  assert.ok(catatan.includes(`**${JUMLAH_DOMAIN} domain**`) && catatan.includes(`**${JUMLAH_DIBUKA} domain**`))
  assert.ok(readme.includes(`${JUMLAH_DOMAIN} official domains`) && readme.includes(`${JUMLAH_DIBUKA} of them`))
  for (const b of ['id', 'en'] as const) assert.match(TEKS[b].tautan.batas(JUMLAH_DOMAIN, JUMLAH_DIBUKA), new RegExp(`${JUMLAH_DOMAIN}.*${JUMLAH_DIBUKA}`))
})
test('tautan resmi yang bisa diketuk selalu berada di domain resmi merek itu', () => {
  for (const m of MEREK) { const h = lihat('https://' + m.buka); assert.equal(h.vonis, 'resmi', m.nama); assert.ok(m.domain.some((d) => new URL('https://' + m.buka).hostname.endsWith(d)), m.nama) }
})
test('domain yang tidak dikenal selalu hati-hati atau berbahaya, tidak pernah resmi', () => {
  for (const [t] of [...TIRUAN, ...TIRUAN_BARU, ...DI_LUAR_DAFTAR, ...DI_LUAR_BARU, ...PEMENDEK_BARU]) assert.notEqual(lihat(t).vonis, 'resmi', t)
  assert.equal(lihat('https://www.ui.ac.id/').vonis, 'hati')
  assert.doesNotMatch(JSON.stringify(Object.values(TEKS).map((x) => [x.tautan.resmi('x'), x.tautan.resmiIsi, x.tautan.hatiIsi, x.tautan.skala])), /\bis safe\b|pasti aman|tautan ini aman/i)
})
test('merek yang ditiru dikenali dan dibandingkan dengan domain resminya', () => {
  for (const [t, m] of [['https://bca-verifikasi-akun.contoh', 'BCA'], ['https://klaimdanakaget.contoh', 'DANA'], ['https://usps-redelivery.contoh/pay', 'USPS'], ['https://www.bri.co.id.layanan-tarif.contoh/setuju', 'BRI'], ['http://192.0.2.44/bca/login', 'BCA']] as const) assert.equal(lihat(t).ditiru?.nama, m, t)
})
test('beberapa tautan sekaligus dinilai dari yang paling berisiko', () => {
  const x = periksaTempelan('Resmi: https://www.bca.co.id/ atau https://bca-hadiah.contoh/klaim ya')
  assert.equal(x.jumlah, 2); assert.equal(x.hasil.jenis === 'tautan' && x.hasil.vonis, 'bahaya')
})
test('alamat di dalam alamat ikut dinilai', () => {
  const h = lihat('https://www.google.com/url?q=https://bca-verifikasi.contoh/login'); assert.equal(h.vonis, 'bahaya'); assert.equal(h.ditiru?.nama, 'BCA'); assert.match(h.tujuan!, /bca-verifikasi/)
})
test('penulisan xn-- dibaca kembali menjadi huruf aslinya', () => {
  for (const l of ['münchen', 'bücher', 'b\u0441a', 'sh\u03BFpee', '银行', 'بنك']) assert.equal(bacaPuny(new URL(`https://${l}.contoh`).hostname.split('.')[0]), l)
  assert.equal(lihat('https://' + new URL('https://b\u0441a.contoh').hostname).ditiru?.nama, 'BCA')
})
test('alamat pratinjau hanya diberikan untuk layanan yang menyediakannya', () => {
  assert.equal(pratinjauPendek('bit.ly', '/abc'), 'bit.ly/abc+'); assert.equal(pratinjauPendek('tinyurl.com', '/abc'), 'preview.tinyurl.com/abc'); assert.equal(pratinjauPendek('s.id', '/abc'), undefined); assert.equal(pratinjauPendek('bit.ly', '/<b>'), undefined)
})
test('masukan aneh tidak pernah menimbulkan galat dan selesai dengan cepat', () => {
  for (const t of [...ANEH, ...ANEH_BARU]) { const a = performance.now(); periksaTempelan(t); assert.ok(performance.now() - a < 200, JSON.stringify(t).slice(0, 40)) }
  assert.equal(periksaTautan('').jenis, 'kosong')
  for (const t of ['halo apa kabar', 'https://', 'bca', 'mailto:halo@bca.co.id']) assert.equal(periksaTautan(t).jenis, 'bukan', t)
})
test('huruf besar, tanpa https, dan teks di sekitarnya tidak mengubah hasil', () => {
  for (const t of ['https://www.bca.co.id/', 'HTTPS://WWW.BCA.CO.ID/', 'bca.co.id', 'Coba buka https://www.bca.co.id/ ya.']) { const h = lihat(t); assert.equal(h.resmi, 'BCA', t); assert.equal(h.vonis, 'resmi', t) }
})
test('pemilik situs dibaca dari domain utamanya, bukan dari tulisan di depannya', () => {
  assert.equal(lihat('https://bca.co.id.masuk-aman.contoh/login').domain, 'masuk-aman.contoh')
  assert.equal(lihat('https://www.bca.co.id@masuk-aman.contoh/').domain, 'masuk-aman.contoh')
  assert.equal(lihat('https://ibu.toko.co.id/a').domain, 'toko.co.id')
  for (const m of MEREK) for (const d of m.domain) { const h = lihat(`https://www.${d}/`); assert.equal(h.resmi, m.nama, d); assert.equal(h.vonis, 'resmi', d) }
})
test('bagian alamat disusun ulang persis seperti yang ditempel', () => {
  for (const [t] of [...RESMI, ...TIRUAN, ...RESMI_BARU, ...TIRUAN_BARU, ...DI_LUAR_BARU]) { const a = t.replaceAll('[.]', '.'); assert.equal(lihat(t).bagian.map((b) => b.teks).join('').toLowerCase(), a.toLowerCase(), t) }
})
test('setiap tanda punya penjelasan di kedua bahasa, dan contohnya sesuai namanya', () => {
  for (const id of Object.keys(BOBOT) as IdTanda[]) for (const b of ['id', 'en'] as const) { const k = TEKS[b].tautan.tanda[id]({ apa: 'x.contoh', merek: 'BCA', resmi: 'bca.co.id' }); assert.ok(k.judul && k.isi && !/undefined/.test(k.judul + k.isi), id) }
  assert.deepEqual(CONTOH_TAUTAN.map((t) => lihat(t).vonis), ['resmi', 'bahaya', 'hati', 'bahaya', 'bahaya', 'hati']); assert.equal(TEKS.id.tautan.contoh.length, CONTOH_TAUTAN.length)
})
test('tautan tiruan di set uji tidak bisa dibuka', () => {
  for (const [t] of [...TIRUAN, ...TIRUAN_BARU, ...PEMENDEK_BARU]) assert.ok(/\.contoh(?:[:/]|$)/.test(t) || /\[\.\]/.test(t) || /192\.0\.2|203\.0\.113|198\.51\.100|3221226219/.test(t) || t.includes('fiktifsuspect'), t)
})
test('jarak ejaan menghitung huruf tertukar sebagai satu', () => { assert.equal(jarak('tokopedia', 'tokopeida'), 1); assert.equal(jarak('gopay', 'gopey'), 1) })

test('merek yang belum bisa diperiksa disebut di layar tanpa mengubah vonis', () => {
  const m = (t: string) => merekTanpaPembanding(periksaTautan(t))
  for (const [t, n] of [['https://paypal-login.contoh', 'PayPal'], ['https://paypa1.contoh/verify', 'PayPal'], ['https://\u0440aypal.contoh/login', 'PayPal'], ['https://arnazon-refund.contoh', 'Amazon'], ['https://aman.contoh/amazon/masuk', 'Amazon'], ['https://ups-paket-tertahan.contoh', 'UPS'], ['https://klaim-permatabank.contoh', 'Permata Bank'], ['https://www.linkedin.com/login', 'LinkedIn'], ['https://wise.com/login', 'Wise']] as const) assert.equal(m(t), n, t)
  // Kata biasa, merek yang sudah punya pembanding, dan domain resmi tidak diberi keterangan ini
  for (const t of ['https://start-ups.contoh/groups', 'https://otherwise.contoh', 'https://kaitan.contoh/ups', 'https://finance-kampus.contoh', 'https://www.ui.ac.id/', 'https://bca-paypal.contoh', 'https://www.bca.co.id/?x=paypal', 'bukan alamat']) assert.equal(m(t), undefined, t)
  const catatan = baca('../docs/domain-resmi.md'); for (const x of BELUM_DIPERIKSA) { assert.ok(catatan.split('## Tidak dimasukkan')[1].split('## Yang sudah')[0].includes(x.nama), x.nama); assert.ok(!MEREK.some((y) => y.nama === x.nama), x.nama) }
  assert.equal(BELUM_DIPERIKSA.length, 19)
})

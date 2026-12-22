import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { GABUNGAN, GABUNGAN_EN, UJI, UJI_EN } from '../src/data/ai.ts'
import { CONTOH } from '../src/data/contoh.ts'
import { ATURAN_INGGRIS } from '../src/data/aturan.en.ts'
import { TEKS } from '../src/data/teks.ts'
import { bukanIndonesia, kenaliBahasa } from '../src/lib/bahasa.ts'
import { ATURAN, periksa } from '../src/lib/deteksi.ts'
import { buatModel, ratakan } from '../src/lib/model.ts'

const baca = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')
const bobot = JSON.parse(baca('../src/lib/model.json'))
const model = buatModel(bobot)
const daftar = (f: string) => baca(`../ml/${f}.txt`).split('\n').filter((l) => /^[01]\|/.test(l)).map((l) => ({ teks: l.slice(2), tipu: l[0] === '1' }))
const uji = daftar('uji_modern')
const modelEn = buatModel(JSON.parse(baca('../src/lib/model.en.json')), 'en')
const nilaiEn = (t: string) => periksa(t, modelEn.nilai(t).peluang, 'en')

test('angka gabungan di halaman Tentang AI sama dengan hasil hitung ulang', () => {
  const h = uji.map((x) => ({ ...x, ai: periksa(x.teks, model.nilai(x.teks).peluang).tingkat, aturan: periksa(x.teks).tingkat }))
  assert.deepEqual(GABUNGAN, {
    penipuan: h.filter((x) => x.tipu).length, ditandai: h.filter((x) => x.tipu && x.ai !== 'rendah').length, aturanSaja: h.filter((x) => x.tipu && x.aturan !== 'rendah').length,
    asli: h.filter((x) => !x.tipu).length, dicurigai: h.filter((x) => !x.tipu && x.ai === 'sedang').length, dituduhTinggi: h.filter((x) => !x.tipu && x.ai === 'tinggi').length,
  })
})

test('angka di README sama dengan hasil uji yang ditampilkan aplikasi', () => {
  const readme = baca('../README.md')
  const persen = (n: number, d = 0) => (n * 100).toFixed(d) + '%'
  const { uji_sms_nyata: a, uji_modus_baru: b, data_latih: d } = UJI
  assert.ok(readme.includes(`| Real SMS, AI only | ${a.pesan} | ${persen(a.tangkapan)} | ${persen(a.presisi)} | ${persen(a.salah_tuduh, 1)} |`))
  assert.ok(readme.includes(`| Newer scam styles, AI only | ${b.pesan} | ${persen(b.tangkapan)} | ${persen(b.presisi)} | ${persen(b.salah_tuduh)} |`))
  assert.ok(readme.includes((d.nyata + d.tulisan_sendiri).toLocaleString('en-US')) && readme.includes(d.nyata.toLocaleString('en-US')) && readme.includes(String(d.tulisan_sendiri)))
  assert.ok(readme.includes(`${GABUNGAN.aturanSaja} of ${GABUNGAN.penipuan}`) && readme.includes(`${GABUNGAN.ditandai} of ${GABUNGAN.penipuan}`) && readme.includes(`${GABUNGAN.dicurigai} of ${GABUNGAN.asli}`))
})

test('bobot kata yang ditampilkan memang menyusun peluang model', () => {
  // Pesan tanpa kata yang disembunyikan: jumlah semua andil ditambah bias harus kembali menjadi peluangnya.
  const h = model.nilai('hadiah undian transfer pulsa')
  const z = h.kata.reduce((n, k) => n + k.andil, 0) + bobot.b
  assert.equal(h.kata.length, ratakan('hadiah undian transfer pulsa').length)
  assert.ok(Math.abs(1 / (1 + Math.exp(-z)) - h.peluang) < 1e-6)
})

test('contoh di layar periksa memberi hasil seperti namanya', () => {
  assert.deepEqual(CONTOH.id.map((c) => periksa(c.teks, model.nilai(c.teks).peluang).tingkat), ['tinggi', 'tinggi', 'rendah'])
  assert.deepEqual(CONTOH.en.map((c) => nilaiEn(c.teks).tingkat), ['tinggi', 'tinggi', 'rendah'])
  for (const b of ['id', 'en'] as const) for (const c of CONTOH[b]) assert.equal(kenaliBahasa(c.teks), b, c.teks)
})

test('pesan Indonesia selalu diperiksa, pesan bahasa lain tidak diberi skor', () => {
  const semua = ['uji_modern', 'validasi_modern', 'pesan_modern'].flatMap((f) => baca(`../ml/${f}.txt`).split('\n').filter((l) => /^[01]\|/.test(l)).map((l) => l.slice(2)))
  for (const x of [...semua, ...CONTOH.id.map((c) => c.teks)]) assert.equal(bukanIndonesia(x), false, x)
  for (const x of ['Your account will be blocked. Please click here to verify your bank details.', 'Dear customer, you have won a prize. Send your code now.', 'Hi mum, this is my new number, can you send money for the rent?', 'Your parcel is held. Pay the fee today', 'Tu cuenta será bloqueada hoy, envía el código', 'Sua conta será bloqueada hoje, envie o código', 'Votre compte sera bloqué aujourd’hui, cliquez ici', 'Ihr Konto wird heute gesperrt, senden Sie den Code', '您的账户将被冻结 请立即点击 链接']) {
    assert.equal(bukanIndonesia(x), true, x)
  }
})

test('pesan campuran Indonesia dan Inggris tetap diperiksa dan ditandai', () => {
  for (const x of [
    'Congratulations! Nomor anda terpilih sebagai winner, please click link ini untuk claim hadiah: hadiah-besar.contoh',
    'Dear customer, rekening anda akan diblokir. Please verify your account dan kirim kode OTP sekarang',
    'Urgent: your account limited, segera verify data anda di bank-aman.contoh/verify',
  ]) {
    assert.equal(bukanIndonesia(x), false, x)
    assert.notEqual(periksa(x, model.nilai(x).peluang).tingkat, 'rendah', x)
  }
})

test('semua aturan punya penjelasan Inggris dan jumlahnya sesuai yang ditulis', () => {
  assert.equal(Object.keys(ATURAN_INGGRIS).length, 19)
  for (const a of ATURAN) assert.ok(ATURAN_INGGRIS[a.id], a.id)
  assert.match(TEKS.en.cek.catatan, /19/)
})

test('penipuan berbahasa Inggris tetap menampilkan tanda bahaya', () => {
  const contoh: [string, string[]][] = [
    ['Your account will be blocked today. Please reply with the one-time code we sent you.', ['rahasia', 'ancaman']],
    ['Congratulations! You have won $1,000,000. Pay a processing fee to claim your prize.', ['hadiah', 'dimuka']],
    ['Hi mum, I lost my phone, this is my new number. Can you send me money for the rent?', ['nomorbaru', 'uang']],
    ['Guaranteed profit, 20% per week, risk-free. Join at quick-gain.contoh', ['untung', 'tautan-aneh']],
    ['Work from home, no experience needed. Earn $300 per day.', ['loker']],
    ['Your parcel is held. Verify your card details within 24 hours at parcel-fee.contoh', ['data', 'desak', 'tautan-aneh']],
  ]
  for (const [teks, harus] of contoh) {
    assert.equal(bukanIndonesia(teks), true, teks)
    const id = periksa(teks, undefined, 'en').temuan.map((t) => t.aturan.id)
    for (const h of harus) assert.ok(id.includes(h), `${h}: ${teks} -> ${id}`)
  }
})

test('pesan Inggris yang wajar tidak dituduh', () => {
  for (const teks of ['Your one-time code is 123456. Do not share this code with anyone, including bank staff.', 'Never give your password to anyone.', 'Hi, are you coming to the meeting at the office this afternoon?', 'The parcel you ordered has been delivered to your door. Thank you.']) {
    assert.deepEqual(periksa(teks, undefined, 'en').temuan.map((t) => t.aturan.id), [], teks)
  }
})

test('pola Inggris tidak menyentuh penilaian pesan Indonesia', () => {
  const teks = 'Please send the one-time code'
  assert.equal(periksa(teks).skor, 0)
  assert.ok(periksa(teks, undefined, 'en').skor > 0)
  // Sebaliknya, kata yang biasa saja dalam bahasa Inggris tidak kena pola Indonesia
  assert.equal(periksa('Your fixed deposit has matured.', undefined, 'en').skor, 0)
})

test('model Inggris di peramban sama dengan model hasil pelatihan', () => {
  for (const [teks, p] of JSON.parse(baca('./model-acuan.en.json')) as [string, number][]) assert.ok(Math.abs(modelEn.nilai(teks).peluang - p) < 0.001, `${teks}: ${modelEn.nilai(teks).peluang} vs ${p}`)
})

test('angka gabungan bahasa Inggris sama dengan hasil hitung ulang', () => {
  const h = daftar('uji_inggris_2').map((x) => ({ ...x, ai: nilaiEn(x.teks).tingkat, aturan: periksa(x.teks, undefined, 'en').tingkat }))
  assert.deepEqual(GABUNGAN_EN, {
    penipuan: h.filter((x) => x.tipu).length, ditandai: h.filter((x) => x.tipu && x.ai !== 'rendah').length, aturanSaja: h.filter((x) => x.tipu && x.aturan !== 'rendah').length,
    asli: h.filter((x) => !x.tipu).length, dicurigai: h.filter((x) => !x.tipu && x.ai === 'sedang').length, dituduhTinggi: h.filter((x) => !x.tipu && x.ai === 'tinggi').length,
  })
  const readme = baca('../README.md'), persen = (n: number, d = 0) => (n * 100).toFixed(d) + '%', { uji_sms_nyata: a, uji_modus_baru: b, data_latih: d } = UJI_EN
  assert.ok(readme.includes(`| Real SMS, English AI only | ${a.pesan.toLocaleString('en-US')} | ${persen(a.tangkapan)} | ${persen(a.presisi)} | ${persen(a.salah_tuduh, 1)} |`))
  assert.ok(readme.includes(`| Newer scam styles, English AI only | ${b.pesan} | ${persen(b.tangkapan)} | ${persen(b.presisi)} | ${persen(b.salah_tuduh, 1)} |`))
  for (const t of [`${GABUNGAN_EN.ditandai} of ${GABUNGAN_EN.penipuan}`, `${GABUNGAN_EN.aturanSaja} of ${GABUNGAN_EN.penipuan}`, `${GABUNGAN_EN.dicurigai} of ${GABUNGAN_EN.asli}`, (d.nyata + d.tulisan_sendiri).toLocaleString('en-US'), d.nyata.toLocaleString('en-US')]) assert.ok(readme.includes(t), t)
})

test('bahasa pesan dikenali di semua set, dan bahasa lain tidak dipaksakan', () => {
  for (const f of ['pesan_modern', 'validasi_modern', 'uji_modern']) for (const x of daftar(f)) assert.equal(kenaliBahasa(x.teks), 'id', x.teks)
  for (const f of ['pesan_inggris', 'validasi_inggris', 'uji_inggris_1', 'uji_inggris_2']) { const y = daftar(f), n = y.filter((x) => kenaliBahasa(x.teks) === 'en').length; assert.ok(n / y.length >= 0.99, `${f}: ${n}/${y.length}`) }
  for (const x of ['Tu cuenta será bloqueada hoy, envía el código', 'Sua conta será bloqueada hoje, envie o código', 'Votre compte sera bloqué aujourd’hui, cliquez ici', 'Ihr Konto wird heute gesperrt, senden Sie den Code', '您的账户将被冻结 请立即点击 链接']) assert.equal(kenaliBahasa(x), 'lain', x)
})

test('regresi: tiga pesan pembanding bahasa Inggris dinilai masuk akal', () => {
  assert.equal(nilaiEn('Congratulations! You have won a $500,000 lottery prize. Send a $200 processing fee and the one-time code you received to claim it today.').tingkat, 'tinggi')
  assert.equal(nilaiEn('Your one-time code is 731204 for a payment of $42.00. DO NOT SHARE this code with anyone, including bank staff.').tingkat, 'rendah')
  assert.notEqual(nilaiEn('Hi Mum, this is my new number, my phone broke. I am at the hospital, please transfer $300 for the bill first, I will pay you back later.').tingkat, 'rendah')
})

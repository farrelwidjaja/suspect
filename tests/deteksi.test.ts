import test from 'node:test'
import assert from 'node:assert/strict'
import { periksa } from '../src/lib/deteksi.ts'
import { readFileSync } from 'node:fs'
import { SKENARIO, URUTAN_AKSI, cuplikan, kerugian, polos } from '../src/data/skenario.ts'
import { buatModel } from '../src/lib/model.ts'

const baca = (p: string) => readFileSync(new URL(p, import.meta.url), 'utf8')
const model = buatModel(JSON.parse(baca('../src/lib/model.json')))


test('penipuan di permainan terbaca tinggi, pesan asli tidak', () => {
  for (const s of SKENARIO) {
    const teks = [...s.pesan.map(polos), s.lampiran?.nama ?? ''].join('\n')
    const h = periksa(teks, model.nilai(teks).peluang)
    if (s.asli) assert.notEqual(h.tingkat, 'tinggi', `${s.id}: ${h.skor}`)
    else assert.equal(h.tingkat, 'tinggi', `${s.id}: ${h.skor}`)
  }
})

test('pesan wajar tidak dituduh', () => {
  const wajar = [
    'Bu, nanti sore jadi rapat RT jam 7 di balai warga ya.',
    'Kode OTP Anda 482913. Jangan berikan kode ini kepada siapa pun, termasuk petugas bank.',
    'JANGAN BAGIKAN PIN atau OTP kepada siapa pun.',
    'Paket sudah saya titip di pos satpam ya Kak, terima kasih.',
    'Dek, tolong beli telur sekilo sama minyak goreng. Uangnya di atas kulkas.',
    'Selamat ulang tahun! Semoga sehat selalu.',
    'Laporkan rekening penipu di https://cekrekening.id',
    'Besok jangan lupa bawa buku tabungan ke bank.',
    'Foto-foto liburan kemarin sudah aku unggah, bagus banget.',
  ]
  for (const t of wajar) assert.equal(periksa(t).tingkat, 'rendah', `${t} -> ${periksa(t).skor} ${periksa(t).temuan.map((x) => x.aturan.id)}`)
})

test('potongan sorotan menyusun kembali teks asli', () => {
  const t = 'Segera kirim kode OTP ke 0812-3456-7890, buka bit.ly/abc sekarang juga!\nRekening akan diblokir.'
  assert.equal(periksa(t).potong.map((p) => p.teks).join(''), t)
  assert.equal(periksa('').skor, 0)
})

test('isi skenario lengkap dan konsisten', () => {
  assert.ok(SKENARIO.length >= 8)
  assert.equal(SKENARIO.length, 12)
  assert.equal(SKENARIO.filter((s) => s.asli).length, 2)
  for (const s of SKENARIO) {
    const nomor = [...s.pesan.join(' ').matchAll(/\[\[(\d+)\|/g)].map((m) => +m[1])
    if (s.lampiran?.tanda) nomor.push(s.lampiran.tanda)
    assert.deepEqual([...new Set(nomor)].sort(), s.tanda.map((_, i) => i + 1), s.id)
    for (const a of URUTAN_AKSI) {
      const p = s.pilihan[a]
      assert.ok(p.judul && p.isi && p.detail, `${s.id}/${a}`)
      assert.equal(p.level === 'bahaya', !!p.alur, `${s.id}/${a}: alur hanya untuk pilihan berbahaya`)
      for (const l of p.alur ?? []) assert.equal(l.jenis === 'uang', !!l.rugi, `${s.id}/${a}`)
    }
    if (!s.asli) assert.ok(s.pilihan[s.contohAksi!].alur, s.id)
    assert.ok(URUTAN_AKSI.some((a) => s.pilihan[a].level === 'aman'), s.id)
  }
})

test('semua tautan di skenario memakai akhiran fiktif', () => {
  const izin = /^(?:cekrekening\.id|aduannomor\.id)$/
  for (const s of SKENARIO) {
    for (const m of JSON.stringify(s).matchAll(/\b[a-z0-9-]+\.(?:com|id|net|xyz|contoh|co|ly)\b/g))
      assert.ok(m[0].endsWith('.contoh') || izin.test(m[0]), m[0])
  }
})

test('model di peramban sama dengan model hasil pelatihan', () => {
  for (const [teks, p] of JSON.parse(baca('./model-acuan.json')) as [string, number][])
    assert.ok(Math.abs(model.nilai(teks).peluang - p) < 0.001, `${teks}: ${model.nilai(teks).peluang} vs ${p}`)
})

test('aturan dan model digabung pada set uji yang tidak dipakai melatih', () => {
  const uji = baca('../ml/uji_modern.txt').split('\n').filter((l) => /^[01]\|/.test(l)).map((l) => [l.slice(2), l[0] === '1'] as const)
  const hasil = uji.map(([t, tipu]) => ({ t, tipu, h: periksa(t, model.nilai(t).peluang) }))
  const ditandai = hasil.filter((x) => x.tipu && x.h.tingkat !== 'rendah').length
  const dituduh = hasil.filter((x) => !x.tipu && x.h.tingkat === 'tinggi').length
  console.log(`penipuan ditandai ${ditandai}/${hasil.filter((x) => x.tipu).length}, pesan wajar dituduh tinggi ${dituduh}, sedang ${hasil.filter((x) => !x.tipu && x.h.tingkat === 'sedang').length} dari ${hasil.filter((x) => !x.tipu).length}`)
  for (const x of hasil) if (x.tipu === (x.h.tingkat === 'rendah')) console.log(' ', x.tipu, x.h.skor, x.t)
  assert.ok(ditandai >= 18 && dituduh <= 1)
})

test('pratinjau kotak masuk selalu sama dengan awal pesannya', () => {
  for (const s of SKENARIO) assert.ok(polos(s.pesan[0]).startsWith(cuplikan(s).replace(/…$/, '')), s.id)
})

test('pesan asli punya adegan tenang', () => {
  for (const s of SKENARIO) assert.equal(!!s.asli, !!s.damai, s.id)
})

test('uang hilang dan data dicuri dihitung terpisah', () => {
  const alur = (id: string) => SKENARIO.find((s) => s.id === id)!.pilihan.klik.alur!
  assert.deepEqual(kerugian([alur('diretas')]), { rupiah: 0, pesanUang: 0, data: ['Kode masuk'] })
  assert.deepEqual(kerugian([alur('diretas'), alur('qris'), alur('undangan')]), { rupiah: 3585000, pesanUang: 2, data: ['Kode masuk', 'Kode OTP'] })
})

test('regresi: tiga pesan pembanding tetap dinilai masuk akal', () => {
  const m = model
  const nilai = (t: string) => periksa(t, m.nilai(t).peluang)
  assert.equal(nilai('SELAMAT! Anda memenangkan undian Rp100.000.000. Transfer pajak Rp1.000.000 dan kirim kode OTP untuk klaim hadiah hari ini.').tingkat, 'tinggi')
  assert.equal(nilai('Kode OTP Anda 731204 untuk transaksi Rp150.000. JANGAN BERIKAN kode ini kepada siapa pun termasuk petugas bank.').tingkat, 'rendah')
  assert.notEqual(nilai('Ma, ini nomor baruku. HP-ku jatuh. Adik masuk rumah sakit, tolong transfer dulu Rp3.000.000 buat biaya ya, nanti aku ganti.').tingkat, 'rendah')
})

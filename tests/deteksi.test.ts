import test from 'node:test'
import assert from 'node:assert/strict'
import { periksa } from '../src/lib/deteksi.ts'
import { SKENARIO, URUTAN_AKSI, POIN } from '../src/data/skenario.ts'

const polos = (s: string) => s.replace(/\[\[\d+\|(.*?)\]\]/g, '$1')

test('setiap skenario di permainan terbaca berisiko tinggi', () => {
  for (const s of SKENARIO) {
    const teks = [...s.pesan.map(polos), s.lampiran?.nama ?? ''].join('\n')
    const h = periksa(teks)
    assert.ok(h.skor >= 60, `${s.id}: ${h.skor}`)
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
  assert.equal(SKENARIO.length * POIN.aman, 100)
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
    assert.ok(s.pilihan[s.contohAksi].alur, s.id)
  }
})

test('semua tautan di skenario memakai akhiran fiktif', () => {
  const izin = /^(?:cekrekening\.id|aduannomor\.id)$/
  for (const s of SKENARIO) {
    for (const m of JSON.stringify(s).matchAll(/\b[a-z0-9-]+\.(?:com|id|net|xyz|contoh|co|ly)\b/g))
      assert.ok(m[0].endsWith('.contoh') || izin.test(m[0]), m[0])
  }
})

import { useMemo, useRef, useState } from 'react'
import { periksa, type Tingkat } from '../lib/deteksi.ts'

const CONTOH = [
  { nama: 'Contoh penipuan', teks: 'Pelanggan Yth, rekening Anda akan diblokir hari ini. Segera kirim kode OTP yang masuk ke nomor ini atau isi data di bank-arunika.contoh/verifikasi sebelum pukul 15.00.' },
  { nama: 'Contoh pesan wajar', teks: 'Kode OTP Anda 482913. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku petugas bank.' },
]
const KATA: Record<Tingkat, { judul: string; isi: string }> = {
  tinggi: { judul: 'Risiko tinggi', isi: 'Jangan balas, jangan klik, jangan kirim uang. Pastikan lewat kanal resmi, lalu laporkan.' },
  sedang: { judul: 'Perlu dicurigai', isi: 'Jangan bertindak dulu. Hubungi pengirimnya lewat nomor atau aplikasi yang sudah kamu kenal.' },
  rendah: { judul: 'Tanda bahaya sedikit', isi: 'Ini belum tentu aman. Kalau pesannya meminta uang atau data, tetap pastikan dulu orangnya.' },
}

export function Periksa() {
  const [teks, setTeks] = useState('')
  const [diperiksa, setDiperiksa] = useState('')
  const hasilRef = useRef<HTMLElement>(null)
  const h = useMemo(() => (diperiksa ? periksa(diperiksa) : null), [diperiksa])
  const jalankan = (t: string) => {
    setDiperiksa(t.trim())
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const halus = !matchMedia('(prefers-reduced-motion: reduce)').matches
      hasilRef.current?.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'nearest' })
    }))
  }
  return (
    <main className="halaman periksa">
      <h1>Periksa pesan mencurigakan</h1>
      <p className="pembuka">Salin pesan yang kamu terima, lalu tempel di sini. Pesanmu diperiksa di ponsel atau laptop ini dan tidak dikirim ke mana pun.</p>
      <div className="periksa-kolom">
        <form onSubmit={(e) => { e.preventDefault(); if (teks.trim()) jalankan(teks) }}>
          <label htmlFor="pesan">Isi pesan</label>
          <textarea id="pesan" rows={8} value={teks} maxLength={5000} onChange={(e) => setTeks(e.target.value)} placeholder="Tempel pesan di sini" />
          <div className="baris-tombol">
            <button type="submit" className="tombol utama" disabled={!teks.trim()}>Periksa pesan</button>
            {teks && <button type="button" className="tombol" onClick={() => { setTeks(''); setDiperiksa('') }}>Kosongkan</button>}
          </div>
          <p className="coba">Belum punya pesan? Coba salah satu:</p>
          <div className="baris-tombol">
            {CONTOH.map((c) => <button key={c.nama} type="button" className="tombol tipis" onClick={() => { setTeks(c.teks); jalankan(c.teks) }}>{c.nama}</button>)}
          </div>
        </form>
        <section ref={hasilRef} aria-live="polite" className="periksa-hasil">
          {!h && <p className="menunggu">Hasil pemeriksaan akan muncul di sini, lengkap dengan bagian pesan yang perlu dicurigai.</p>}
          {h && <>
            <div className={'nilai t-' + h.tingkat}>
              <p className="nilai-angka"><strong>{h.skor}</strong> dari 100</p>
              <h2>{h.temuan.length ? KATA[h.tingkat].judul : 'Tidak ada tanda bahaya yang dikenali'}</h2>
              <div className="meter" aria-hidden="true"><i style={{ width: Math.max(2, h.skor) + '%' }} /></div>
              <p>{KATA[h.tingkat].isi}</p>
            </div>
            <p className="gelembung sorot">{h.potong.map((p, i) => p.nomor ? <mark key={i}>{p.teks}<sup>{p.nomor}</sup></mark> : <span key={i}>{p.teks}</span>)}</p>
            {h.temuan.length > 0 && (
              <ol className="temuan">{h.temuan.map((t) => <li key={t.aturan.id}><span className="no" aria-hidden="true">{t.nomor}</span><div><strong>{t.aturan.judul}</strong><p>{t.aturan.kenapa}</p></div></li>)}</ol>
            )}
            {h.tingkat !== 'rendah' && <a className="tombol" href="#/lapor">Lihat cara lapor</a>}
            <p className="catatan">Skor dihitung dari pola kata, jadi bisa keliru. Kalau ragu, tanyakan ke orang yang kamu percaya.</p>
          </>}
        </section>
      </div>
    </main>
  )
}

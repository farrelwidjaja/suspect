import { useEffect, useMemo, useRef, useState } from 'react'
import { periksa, type Tingkat } from '../lib/deteksi.ts'
import { gerakTenang, useHitung } from '../lib/gerak.ts'
import { muatModel, type Model } from '../lib/model.ts'
import { Sorot } from './Pesan.tsx'
import { bunyi } from '../lib/suara.ts'

const CONTOH = [
  { nama: 'Contoh penipuan', teks: 'Pelanggan Yth, rekening Anda akan diblokir hari ini. Segera kirim kode OTP yang masuk ke nomor ini atau isi data di bank-arunika.contoh/verifikasi sebelum pukul 15.00.' },
  { nama: 'Contoh yang halus', teks: 'Halo kak, saya dari agensi hotel. Cukup bantu naikkan rating, sehari bisa dapat setengah juta. Nanti saya pandu sampai cair, japri saja kalau berminat ya.' },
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
  const [model, setModel] = useState<Model | null | undefined>()
  useEffect(() => { muatModel().then(setModel, () => setModel(null)) }, [])
  const n = useMemo(() => (diperiksa && model ? model.nilai(diperiksa) : null), [diperiksa, model])
  const h = useMemo(() => (diperiksa && model !== undefined ? periksa(diperiksa, n?.peluang) : null), [diperiksa, model, n])
  const tampil = useHitung(h?.skor ?? 0, 700)
  const jalankan = (t: string) => {
    bunyi('ketuk')
    setDiperiksa(t.trim())
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const halus = !gerakTenang()
      hasilRef.current?.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'nearest' })
    }))
  }
  return (
    <main className="halaman periksa">
      <h1>Periksa pesan mencurigakan</h1>
      <p className="pembuka">Salin pesan yang kamu terima, lalu tempel di sini. AI kecil yang terpasang di halaman ini memeriksanya langsung di perangkatmu. Pesanmu tidak dikirim ke mana pun.</p>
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
              <p className="nilai-angka"><strong>{tampil}</strong> dari 100</p>
              <h2>{h.skor > 0 ? KATA[h.tingkat].judul : 'Tidak ada tanda bahaya yang dikenali'}</h2>
              <div className="meter" aria-hidden="true"><i style={{ width: Math.max(2, h.skor) + '%' }} /></div>
              <p>{KATA[h.tingkat].isi}</p>
            </div>
            {n && (
              <div className="pendapat">
                <h3>Pendapat AI</h3>
                <p>{n.peluang >= 0.5
                  ? <>Peluang penipuan <strong>{Math.min(99, Math.round(n.peluang * 100))}%</strong>, berdasarkan pesan-pesan yang pernah dipelajari.</>
                  : <>Lebih mirip pesan biasa. Peluang penipuan <strong>{Math.max(1, Math.round(n.peluang * 100))}%</strong>.</>}</p>
                {n.peluang >= 0.5 && n.kata.length > 0 && <p>Kata yang paling memengaruhi: {n.kata.map((k) => <span key={k}><span className="kata">{k}</span>{' '}</span>)}</p>}
              </div>
            )}
            <p className="gelembung sorot">{h.potong.map((p, i) => p.nomor ? <Sorot key={i} teks={p.teks} nomor={p.nomor} /> : <span key={i}>{p.teks}</span>)}</p>
            {h.temuan.length > 0 && (
              <ol className="temuan">{h.temuan.map((t) => <li key={t.aturan.id}><span className="no" aria-hidden="true">{t.nomor}</span>{' '}<div><strong>{t.aturan.judul}</strong>{' '}<p>{t.aturan.kenapa}</p></div></li>)}</ol>
            )}
            {h.tingkat !== 'rendah' && <a className="tombol" href="#/lapor">Lihat cara lapor</a>}
            <p className="catatan">Skor menggabungkan pendapat AI dan daftar tanda bahaya. Keduanya bisa keliru. Kalau ragu, tanyakan ke orang yang kamu percaya.</p>
          </>}
        </section>
      </div>
    </main>
  )
}

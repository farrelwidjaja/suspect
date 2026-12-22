import { useEffect, useState } from 'react'
import { SKENARIO, kecilkan, kerugian, pangkat, rupiah } from '../data/skenario.ts'
import { gambarKartu } from '../lib/kartu.ts'
import { useHitung } from '../lib/gerak.ts'
import { bunyi } from '../lib/suara.ts'
import { pergi, skorDari, type Jawaban } from '../lib/simpan.ts'
import { Kanal, Tips } from './Lapor.tsx'

export function Hasil({ jawaban, ulang }: { jawaban: Jawaban; ulang: () => void }) {
  const [kabar, setKabar] = useState('')
  const dijawab = SKENARIO.filter((s) => jawaban[s.id])
  if (dijawab.length < SKENARIO.length) {
    const sisa = SKENARIO.length - dijawab.length
    return (
      <main className="halaman"><h1>Skormu belum selesai dihitung</h1>
        <p className="pembuka">{`Masih ada ${sisa} pesan yang belum kamu jawab.`}</p>
        <a className="tombol utama" href="#/main">Lanjutkan ke kotak masuk</a></main>
    )
  }
  return <Selesai jawaban={jawaban} ulang={ulang} kabar={kabar} setKabar={setKabar} />
}

function Selesai({ jawaban, ulang, kabar, setKabar }: { jawaban: Jawaban; ulang: () => void; kabar: string; setKabar: (k: string) => void }) {
  const dijawab = SKENARIO
  const skor = skorDari(jawaban)
  const tampil = useHitung(skor, 1300)
  useEffect(() => bunyi('hasil'), [])
  const g = pangkat(skor)
  const kena = dijawab.filter((s) => s.pilihan[jawaban[s.id]].level === 'bahaya')
  const rugi = kerugian(kena.map((s) => s.pilihan[jawaban[s.id]].alur!))
  const alamat = location.href.split('#')[0]
  const teks = `Skor Kebal Tipu saya ${skor} dari 100 (${g.nama}). Coba punyamu di SUSPECT:`

  const bagikan = async () => {
    setKabar('')
    try {
      const file = new File([await gambarKartu(skor)], 'skor-kebal-tipu.png', { type: 'image/png' })
      const data = { text: `${teks} ${alamat}`, files: [file] }
      if (navigator.canShare?.(data)) { await navigator.share(data); return }
      if (navigator.share) { await navigator.share({ text: teks, url: alamat }); return }
      await salin()
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setKabar('Tidak bisa membuka menu berbagi. Coba tombol Salin teks.')
    }
  }
  const salin = async () => {
    try { await navigator.clipboard.writeText(`${teks} ${alamat}`); setKabar('Teks skor sudah disalin. Tinggal tempel di chat.') }
    catch { setKabar(`Salin sendiri teks ini: ${teks} ${alamat}`) }
  }
  const simpan = async () => {
    const url = URL.createObjectURL(await gambarKartu(skor))
    const a = document.createElement('a'); a.href = url; a.download = 'skor-kebal-tipu.png'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    setKabar('Gambar skor sudah disimpan.')
  }

  return (
    <main className="halaman hasil">
      <section className="plat plat-skor">
        <h1>Skor Kebal Tipu</h1>
        <p className="angka" aria-label={`${skor} dari 100`}>{tampil}<span> dari 100</span></p>
        <p className="gelar">{g.nama}</p>
        <p>{g.isi}</p>
      </section>
      <div className="aksi-skor">
        <button type="button" className="tombol utama" onClick={bagikan}>Bagikan skor</button>
        <button type="button" className="tombol" onClick={simpan}>Simpan gambar</button>
        <button type="button" className="tombol" onClick={salin}>Salin teks</button>
        <button type="button" className="tombol" onClick={() => { ulang(); pergi('main') }}>Main lagi</button>
      </div>
      <p className="kabar" role="status">{kabar}</p>

      <section>
        <h2>{kena.length ? `${kena.length} pesan berhasil menipumu` : 'Tidak ada pesan yang berhasil menipumu'}</h2>
        {kena.length > 0 && <>
          <p>Kalau ini sungguhan, inilah kerugianmu:</p>
          <dl className="rugi-akhir">
            <div><dt>Uang hilang</dt>{' '}<dd>{rugi.rupiah ? `${rupiah(rugi.rupiah)} dari ${rugi.pesanUang} pesan` : 'Tidak ada'}</dd></div>{' '}
            <div><dt>Data dicuri</dt>{' '}<dd>{rugi.data.length ? rugi.data.map((d, i) => (i ? kecilkan(d) : d)).join(', ') : 'Tidak ada'}</dd></div>
          </dl>
          <p>Buka lagi pesannya untuk membaca tanda bahayanya.</p>
          <ul className="daftar-kena">{kena.map((s) => <li key={s.id}><a href={'#/main/' + s.id}>{s.modus}</a></li>)}</ul>
        </>}
      </section>
      <section><h2>Enam kebiasaan supaya tetap kebal</h2><Tips /></section>
      <section><h2>Kalau terjadi sungguhan, lapor ke sini</h2><Kanal /></section>
    </main>
  )
}

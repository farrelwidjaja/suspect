import { SKENARIO } from '../data/skenario.ts'
import { Aliran } from './Aliran.tsx'

const ALUR = SKENARIO[0].pilihan.klik.alur!

export function Beranda({ dijawab }: { dijawab: number }) {
  const sedang = dijawab > 0 && dijawab < SKENARIO.length
  return (
    <main className="beranda">
      <div className="beranda-kiri">
        <div className="plat plat-utama">
          <i className="sekrup" /><i className="sekrup" /><i className="sekrup" /><i className="sekrup" />
          <h1>Pesan asing harap diperiksa dulu</h1>
          <p>Berlaku 1 × 24 jam</p>
        </div>
        <p className="pembuka">{`Ada ${SKENARIO.length} pesan masuk di ponsel simulasi ini, dan tidak semuanya penipuan. Baca, lalu pilih tindakanmu. Kalau salah langkah, kamu akan melihat ke mana data dan uangmu pergi.`}</p>
        <div className="baris-tombol">
          <a className="tombol utama besar" href="#/main">{sedang ? `Lanjutkan, sudah ${dijawab} dari ${SKENARIO.length}` : 'Buka kotak masuk'}</a>
          <a className="tombol besar" href="#/periksa">Periksa pesanmu sendiri</a>
        </div>
        <p className="catatan">Gratis, tanpa daftar. Semua nama, nomor, dan rekening di permainan ini fiktif.</p>
      </div>
      <div className="beranda-kanan">
        <p className="judul-contoh">Satu ketukan pada undangan palsu:</p>
        <Aliran langkah={ALUR} contoh />
      </div>
    </main>
  )
}

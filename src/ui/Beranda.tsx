import { useBahasa } from '../lib/bahasa.ts'
import { Aliran } from './Aliran.tsx'
import { Dampak } from './Dampak.tsx'

export function Beranda({ dijawab }: { dijawab: number }) {
  const { T, S } = useBahasa()
  const t = T.beranda
  const selesai = dijawab === S.length
  return (
    <main className="beranda">
      <div className="beranda-kiri">
        <div className="plat plat-utama">
          <i className="sekrup" /><i className="sekrup" /><i className="sekrup" /><i className="sekrup" />
          <h1>{t.plat}</h1>
          <p>{t.cap}</p>
        </div>
        <p className="masalah">{t.masalah}</p>
        <p className="cara">{t.cara}</p>
        <div className="baris-tombol">
          <a className="tombol utama besar" href={selesai ? '#/hasil' : '#/main'}>{selesai ? t.lihatSkor : dijawab ? t.lanjut(dijawab, S.length) : t.mulai}</a>
          <a className="tombol besar polos" href="#/periksa">{t.periksa}</a>
        </div>
        <p className="catatan">{t.catatan}{t.kurs && ' ' + t.kurs}</p>
      </div>
      <div className="beranda-kanan">
        <Aliran langkah={S[0].pilihan.klik.alur!} contoh judul={t.contoh} />
      </div>
      <section className="dampak">
        <p className="inti">{t.inti}</p>
        <Dampak judul={t.dampakJudul} />
      </section>
    </main>
  )
}

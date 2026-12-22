import { SUMBER_DAMPAK } from '../data/dampak.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { Aliran } from './Aliran.tsx'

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
        <h2>{t.dampakJudul}</h2>
        <p>{t.dampakPeriode}</p>
        <dl className="angka-resmi">{t.dampak.map(([angka, arti]) => <div key={angka}><dt>{arti}</dt><dd>{angka}</dd></div>)}</dl>
        <p className="dampak-tutup">{t.dampakTutup}</p>
        <p className="catatan">{t.dampakSumber[0]}<a href={SUMBER_DAMPAK.ojk} target="_blank" rel="noopener noreferrer">{t.dampakSumber[1]}</a>{t.dampakSumber[2]}<a href={SUMBER_DAMPAK.persen} target="_blank" rel="noopener noreferrer">{t.dampakSumber[3]}</a>{t.dampakSumber[4]}</p>
      </section>
    </main>
  )
}

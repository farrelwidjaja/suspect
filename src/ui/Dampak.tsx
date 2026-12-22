import { SUMBER_DAMPAK as U } from '../data/dampak.ts'
import { useBahasa } from '../lib/bahasa.ts'

const Sumber = ({ potong, tautan }: { potong: string[]; tautan: [string, string] }) => (
  <p className="catatan">{potong[0]}<a href={tautan[0]} target="_blank" rel="noopener noreferrer">{potong[1]}</a>{potong[2]}<a href={tautan[1]} target="_blank" rel="noopener noreferrer">{potong[3]}</a>{potong[4]}</p>
)

/** Angka resmi beserta periode dan sumbernya, lalu pandangan proyek ini yang ditulis terpisah. */
export function Dampak({ judul }: { judul: string }) {
  const t = useBahasa().T.beranda
  return (
    <>
      <h2>{judul}</h2>
      <p>{t.dampakPeriode}</p>
      <dl className="angka-resmi">{t.dampak.map(([angka, arti]) => <div key={angka}><dt>{arti}</dt><dd>{angka}</dd></div>)}</dl>
      <Sumber potong={t.dampakSumber} tautan={[U.ojk, U.persen]} />
      <div className="dampak-baru"><p>{t.dampakBaru}</p><Sumber potong={t.dampakBaruSumber} tautan={[U.ojk2026, U.periode2026]} /><p>{t.dampakBeda}</p></div>
      <p className="dampak-tutup">{t.dampakTutup}</p>
    </>
  )
}

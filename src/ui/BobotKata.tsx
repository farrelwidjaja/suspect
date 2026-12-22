import { GLOS } from '../data/contoh.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { PENGGANTI, kuatPengaruh, type AndilKata, type BahasaModel } from '../lib/model.ts'

/** Pengaruh tiap kata pada pendapat AI. Biasanya ditulis dengan kata biasa. Angka aslinya hanya ditampilkan di halaman Tentang AI. */
export function BobotKata({ kata, bahasa, angka = false }: { kata: AndilKata[]; bahasa: BahasaModel; angka?: boolean }) {
  const { b, T } = useBahasa()
  const t = T.cek
  const maks = Math.max(...kata.map((k) => Math.abs(k.andil)))
  const duaArah = kata.some((k) => k.andil > 0) && kata.some((k) => k.andil < 0)
  const tulis = (n: number) => (angka
    ? (n > 0 ? '+' : '−') + Math.abs(n).toFixed(2).replace('.', b === 'en' ? '.' : ',')
    : t.pengaruh[n > 0 ? 'naik' : 'turun'][kuatPengaruh(n)])
  return (
    <table className={'bobot' + (duaArah ? '' : ' satu-arah') + (angka ? '' : ' bobot-awam')}>
      <caption>{t.kata}</caption>
      <thead className="sembunyi"><tr><th scope="col">{t.kolomKata}</th><th scope="col">{t.kolomBobot}</th></tr></thead>
      <tbody>{kata.map((k) => (
        <tr key={k.kata}>
          <th scope="row">{PENGGANTI[k.kata]?.[b] ?? k.kata}{b === 'en' && bahasa === 'id' && GLOS[k.kata] && GLOS[k.kata] !== k.kata && <span>{' '}{GLOS[k.kata]}</span>}</th>
          <td><span className="batang" aria-hidden="true"><i className={k.andil > 0 ? 'naik' : 'turun'} style={{ width: `${(Math.abs(k.andil) / maks) * (duaArah ? 50 : 100)}%` }} /></span><span className="bobot-angka">{tulis(k.andil)}</span></td>
        </tr>
      ))}</tbody>
    </table>
  )
}

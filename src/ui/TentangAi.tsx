import { useEffect, useState } from 'react'
import { GABUNGAN as G, LISENSI, REPO, SUMBER, UJI, UJI_TAUTAN as L } from '../data/ai.ts'
import { CONTOH } from '../data/contoh.ts'
import { PANGKAT } from '../data/skenario.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { muatModel, type AndilKata } from '../lib/model.ts'
import { BobotKata } from './BobotKata.tsx'
import { Dampak } from './Dampak.tsx'

/** Satu titik mewakili satu pesan uji, supaya angkanya bisa dihitung sendiri oleh pembaca. */
function Titik({ isi, dari, kelas, arti }: { isi: number; dari: number; kelas: string; arti: [string, string] }) {
  return (
    <>
      <div className={'titik-uji ' + kelas + (dari > 20 ? ' rapat' : '')} aria-hidden="true">{Array.from({ length: dari }, (_, i) => <i key={i} className={i < isi ? 'isi' : ''} />)}</div>
      <p className={'titik-arti ' + kelas}><span><i className="isi" />{`${arti[0]} ${isi}`}</span>{' '}<span><i />{`${arti[1]} ${dari - isi}`}</span></p>
    </>
  )
}

export function TentangAi() {
  const { b, T } = useBahasa()
  const t = T.tentang
  const [kata, setKata] = useState<AndilKata[]>()
  useEffect(() => { muatModel().then((m) => setKata(m.nilai(CONTOH[1].teks).kata), () => {}) }, [])
  const persen = (n: number) => (Math.round(n * 1000) / 10).toFixed(n * 100 % 1 && n < 0.1 ? 1 : 0).replace('.', b === 'en' ? '.' : ',') + '%'
  const ribu = (n: number) => n.toLocaleString(b === 'en' ? 'en-US' : 'id-ID')
  const { nyata, tulisan_sendiri: sendiri } = UJI.data_latih
  return (
    <main className="halaman tentang">
      <header className="halaman-kepala"><h1>{t.judul}</h1><p className="pembuka">{t.pembuka}</p></header>

      <section><h2>{t.cara}</h2>
        <ol className="cara-kerja">{t.langkah.map((x, i) => <li key={x.judul}><span className="no" aria-hidden="true">{i + 1}</span>{' '}<div><strong>{x.judul}</strong>{' '}<p>{x.isi}</p></div></li>)}</ol>
        {kata && <div className="kartu contoh-bobot"><h3>{t.bobotJudul}</h3><p>{t.bobotIsi}</p><blockquote lang="id">{CONTOH[1].teks}</blockquote><BobotKata kata={kata} angka /></div>}
      </section>

      <section><h2>{t.ukur}</h2><p>{t.ukurIsi}</p>
        <h3>{t.baru}</h3>
        <div className="uji-dua">
          <div className="kartu"><strong>{t.tipu(G.ditandai, G.penipuan)}</strong><Titik isi={G.ditandai} dari={G.penipuan} kelas="tepat" arti={[t.ditandai, t.lolos]} /><p>{t.tipuKet(G.aturanSaja)}</p></div>
          <div className="kartu"><strong>{t.wajar(G.dicurigai, G.asli)}</strong><Titik isi={G.dicurigai} dari={G.asli} kelas="keliru" arti={[t.dicurigai, t.benar]} /><p>{t.wajarKet}</p></div>
        </div>
        <h3>{t.aiSaja}</h3>
        <div className="tabel-uji"><table>
          <thead><tr>{t.kolom.map((k) => <th key={k} scope="col">{k}</th>)}</tr></thead>
          <tbody>{([[t.barisSms, UJI.uji_sms_nyata], [t.barisBaru, UJI.uji_modus_baru]] as const).map(([nama, u]) => (
            <tr key={nama}><th scope="row">{nama}</th>{[ribu(u.pesan), persen(u.tangkapan), persen(u.presisi), persen(u.salah_tuduh)].map((x, i) => <td key={i} data-label={t.kolom[i + 1]}>{x}</td>)}</tr>
          ))}</tbody>
        </table></div>
      </section>

      <section><h2>{t.tautanJudul}</h2><p>{t.tautanIsi}</p>
        <div className="uji-dua">
          <div className="kartu"><strong>{t.tautanTiru(L.tiruanTinggi, L.tiruan)}</strong><Titik isi={L.tiruanTinggi} dari={L.tiruan} kelas="tepat" arti={[t.tinggi, t.tidakTinggi]} /><p>{t.tautanTiruKet(L.tiruanSedang, L.tiruanRendah)}</p></div>
          <div className="kartu"><strong>{t.tautanAsli(L.resmiRendah, L.resmi)}</strong><Titik isi={L.resmiRendah} dari={L.resmi} kelas="tepat" arti={[t.rendah, t.tidakRendah]} /><p>{t.tautanAsliKet(L.luarSedang, L.luar)}</p></div>
        </div>
        <p className="catatan">{t.tautanBatas}</p>
      </section>

      <section><h2>{t.lemah}</h2><ul className="butir">{t.daftarLemah.map((x) => <li key={x}>{x}</li>)}</ul></section>
      <section><h2>{t.batas}</h2><p>{t.batasIsi}</p>
        <ul className="batas-tingkat">{PANGKAT.map((p) => <li key={p.id}><strong>{T.pangkat[p.id].nama}</strong>{' '}<span>{t.batasMulai(p.mulai)}</span>{' '}<p>{t.batasAlasan(p.maksTertipu)}</p></li>)}</ul>
        <p>{t.batasCatatan}</p></section>
      <section><h2>{t.privasi}</h2><ul className="butir">{t.daftarPrivasi.map((x) => <li key={x}>{x}</li>)}</ul><p className="info">{t.buktikan}</p>
        <a className="tombol utama" href="#/periksa">{t.coba}</a></section>

      <section className="tentang-dampak"><Dampak judul={t.dampak} /></section>

      <section><h2>{t.data}</h2><p>{t.dataIsi(ribu(nyata + sendiri), ribu(nyata), ribu(sendiri))}</p>
        <ul className="sumber">{SUMBER.map((s) => <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" lang="en">{s.rujukan}</a>{` ${LISENSI.nama}.`}</li>)}</ul>
        <p>{t.lisensi} <a href={LISENSI.url} target="_blank" rel="noopener noreferrer">{LISENSI.nama}</a>. {t.detail} <a href={REPO} target="_blank" rel="noopener noreferrer">{t.repo}</a>.</p>
      </section>
    </main>
  )
}

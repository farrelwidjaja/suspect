import { useEffect, useMemo, useRef, useState } from 'react'
import { ATURAN_INGGRIS } from '../data/aturan.en.ts'
import { CONTOH, GLOS } from '../data/contoh.ts'
import { bukanIndonesia, useBahasa } from '../lib/bahasa.ts'
import { periksa } from '../lib/deteksi.ts'
import { gerakTenang, useHitung } from '../lib/gerak.ts'
import { PENGGANTI, muatModel, type AndilKata, type Model } from '../lib/model.ts'
import { bunyi } from '../lib/suara.ts'
import { Ikon } from './Ikon.tsx'
import { Sorot } from './Pesan.tsx'

/** Dihitung dari catatan peramban sendiri, bukan angka tetap. */
const permintaanKeluar = () => performance.getEntriesByType('resource').filter((r) => /^https?:/.test(r.name) && new URL(r.name).origin !== location.origin).length

function BobotKata({ kata }: { kata: AndilKata[] }) {
  const { b, T } = useBahasa()
  const maks = Math.max(...kata.map((k) => Math.abs(k.andil)))
  const lebar = kata.some((k) => k.andil > 0) && kata.some((k) => k.andil < 0) ? 50 : 100
  const angka = (n: number) => (n > 0 ? '+' : '−') + Math.abs(n).toFixed(2).replace('.', b === 'en' ? '.' : ',')
  return (
    <table className={'bobot' + (kata.every((k) => k.andil > 0) || kata.every((k) => k.andil < 0) ? ' satu-arah' : '')}>
      <caption>{T.cek.kata}</caption>
      <thead className="sembunyi"><tr><th scope="col">{T.cek.kolomKata}</th><th scope="col">{T.cek.kolomBobot}</th></tr></thead>
      <tbody>{kata.map((k) => (
        <tr key={k.kata}>
          <th scope="row">{PENGGANTI[k.kata]?.[b] ?? k.kata}{b === 'en' && GLOS[k.kata] && GLOS[k.kata] !== k.kata && <span>{' '}{GLOS[k.kata]}</span>}</th>
          <td><span className="batang" aria-hidden="true"><i className={k.andil > 0 ? 'naik' : 'turun'} style={{ width: `${(Math.abs(k.andil) / maks) * lebar}%` }} /></span><span className="bobot-angka">{angka(k.andil)}</span></td>
        </tr>
      ))}</tbody>
    </table>
  )
}

export function Periksa() {
  const { b, T } = useBahasa()
  const t = T.cek
  const [teks, setTeks] = useState('')
  const [diperiksa, setDiperiksa] = useState('')
  const hasilRef = useRef<HTMLElement>(null)
  const [model, setModel] = useState<Model | null | undefined>()
  useEffect(() => { muatModel().then(setModel, () => setModel(null)) }, [])
  const asing = useMemo(() => bukanIndonesia(diperiksa), [diperiksa])
  const n = useMemo(() => (diperiksa && model && !asing ? model.nilai(diperiksa) : null), [diperiksa, model, asing])
  const h = useMemo(() => (diperiksa && model !== undefined ? periksa(diperiksa, n?.peluang) : null), [diperiksa, model, n])
  const tampil = useHitung(h?.skor ?? 0, 700)
  const aturan = (id: string, asal: { judul: string; kenapa: string }) => (b === 'en' ? ATURAN_INGGRIS[id] : asal)
  const arti = CONTOH.find((c) => c.teks === teks)?.arti
  const jalankan = (x: string) => {
    bunyi('ketuk')
    setDiperiksa(x.trim())
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const halus = !gerakTenang()
      hasilRef.current?.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'nearest' })
    }))
  }
  return (
    <main className="halaman periksa">
      <header className="halaman-kepala">
        <h1>{t.judul}</h1>
        <p className="pembuka">{t.pembuka}</p>
        {t.batasJudul && <p className="info"><strong>{t.batasJudul}</strong> {t.batasIsi}</p>}
      </header>
      <div className="periksa-kolom">
        <form onSubmit={(e) => { e.preventDefault(); if (teks.trim()) jalankan(teks) }}>
          <label htmlFor="pesan">{t.isi}</label>
          <textarea id="pesan" lang="id" rows={7} value={teks} maxLength={5000} onChange={(e) => setTeks(e.target.value)} placeholder={t.tempat} />
          {b === 'en' && arti && <p className="arti"><strong>{t.arti}:</strong> {arti}</p>}
          <div className="baris-tombol">
            <button type="submit" className="tombol utama" disabled={!teks.trim()}>{t.tombol}</button>
            {teks && <button type="button" className="tombol polos" onClick={() => { setTeks(''); setDiperiksa('') }}>{t.kosongkan}</button>}
          </div>
          <p className="coba">{t.coba}</p>
          <div className="contoh-pesan">
            {CONTOH.map((c) => <button key={c.nama.id} type="button" className="tombol tipis" onClick={() => { setTeks(c.teks); jalankan(c.teks) }}>{c.nama[b]}</button>)}
          </div>
        </form>
        <section ref={hasilRef} aria-live="polite" className="periksa-hasil">
          {!h && <div className="menunggu"><span className="keadaan-ikon"><Ikon nama="periksa" besar={28} /></span><h2>{t.menungguJudul}</h2><p>{diperiksa && model === undefined ? t.memuat : t.menunggu}</p></div>}
          {h && asing && <div className="nilai t-asing"><h2>{t.asingJudul}</h2><p>{t.asingIsi}</p></div>}
          {h && !asing && <>
            <div className={'nilai t-' + h.tingkat}>
              <p className="nilai-angka"><strong>{tampil}</strong> {t.dari}</p>
              <h2>{h.skor > 0 ? t.tingkat[h.tingkat].judul : t.takAda}</h2>
              <div className="meter" aria-hidden="true"><i style={{ width: Math.max(2, h.skor) + '%' }} /></div>
              <p>{t.tingkat[h.tingkat].isi}</p>
            </div>
            <div className="pendapat">
              <h3>{t.pendapat}</h3>
              {n ? <>
                <p>{t.peluang}<strong>{Math.min(99, Math.max(1, Math.round(n.peluang * 100)))}%</strong>{n.peluang >= 0.5 ? t.peluangTinggi : t.peluangRendah}</p>
                {n.kata.length > 0 && <><BobotKata kata={n.kata} /><p className="catatan">{t.bobot}</p></>}
              </> : <p>{t.gagal}</p>}
              {n && <p className="lokal"><Ikon nama="verifikasi" besar={22} /><span>{t.lokal} {t.permintaan(permintaanKeluar())}</span></p>}
            </div>
          </>}
          {h && (!asing || h.temuan.length > 0) && (
            <div className="temuan-kotak">
              <h3>{t.temuan}</h3>
              <p className="gelembung sorot" lang="id">{h.potong.map((p, i) => p.nomor ? <Sorot key={i} teks={p.teks} nomor={p.nomor} /> : <span key={i}>{p.teks}</span>)}</p>
              {h.temuan.length > 0
                ? <ol className="temuan">{h.temuan.map((x) => { const a = aturan(x.aturan.id, x.aturan); return <li key={x.aturan.id}><span className="no" aria-hidden="true">{x.nomor}</span>{' '}<div><strong>{a.judul}</strong>{' '}<p>{a.kenapa}</p></div></li> })}</ol>
                : <p>{h.skor > 0 ? t.tanpaTemuan : t.takAda + '.'}</p>}
            </div>
          )}
          {h && <>
            {!asing && h.tingkat !== 'rendah' && <a className="tombol" href="#/lapor">{t.lihatLapor}</a>}
            {!asing && <p className="catatan">{t.catatan}</p>}
          </>}
        </section>
      </div>
    </main>
  )
}

import { useMemo, useRef, useState } from 'react'
import { CONTOH_TAUTAN } from '../data/contoh.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { gerakTenang } from '../lib/gerak.ts'
import { bunyi } from '../lib/suara.ts'
import { periksaTautan } from '../lib/tautan.ts'
import { Ikon } from './Ikon.tsx'
import type { Titipan } from './Periksa.tsx'
import { Meter } from './Meter.tsx'

const potong = (t: string, n: number) => (t.length > n ? t.slice(0, n) + '…' : t)

export function PeriksaTautan({ awal }: { awal?: Titipan }) {
  const { T } = useBahasa()
  const t = T.tautan
  // Diingat sekali saat layar dibuka, karena titipannya langsung dikosongkan
  const [asal] = useState(awal)
  const [teks, setTeks] = useState(asal?.teks ?? '')
  const [diperiksa, setDiperiksa] = useState(asal?.teks ?? '')
  const hasilRef = useRef<HTMLElement>(null)
  const h = useMemo(() => periksaTautan(diperiksa), [diperiksa])
  const jalankan = (x: string) => {
    bunyi('ketuk'); setDiperiksa(x)
    requestAnimationFrame(() => requestAnimationFrame(() => hasilRef.current?.scrollIntoView({ behavior: gerakTenang() ? 'auto' : 'smooth', block: 'nearest' })))
  }
  const resmi = h.jenis === 'tautan' ? h.tanda.find((x) => x.resmi)?.resmi : undefined
  return (
    <div className="periksa-kolom">
      <form onSubmit={(e) => { e.preventDefault(); if (teks.trim()) jalankan(teks) }}>
        <label htmlFor="alamat">{t.isi}</label>
        <textarea id="alamat" className="isian-alamat" rows={3} value={teks} maxLength={4000} onChange={(e) => setTeks(e.target.value)} placeholder={t.tempat} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); if (teks.trim()) jalankan(teks) } }} />
        <div className="baris-tombol">
          <button type="submit" className="tombol utama" disabled={!teks.trim()}>{t.tombol}</button>
          {teks && <button type="button" className="tombol polos" onClick={() => { setTeks(''); setDiperiksa('') }}>{t.kosongkan}</button>}
        </div>
        <p className="coba">{t.coba}</p>
        <div className="contoh-pesan">{CONTOH_TAUTAN.map((c, i) => <button key={c} type="button" className="tombol tipis" onClick={() => { setTeks(c); jalankan(c) }}>{t.contoh[i]}</button>)}</div>
        <p className="lokal"><Ikon nama="verifikasi" besar={22} /><span>{t.lokal}</span></p>
      </form>

      <section ref={hasilRef} aria-live="polite" className="periksa-hasil">
        {h.jenis === 'kosong' && <div className="menunggu"><span className="keadaan-ikon"><Ikon nama="tautan" besar={28} /></span><h2>{t.menungguJudul}</h2><p>{t.menunggu}</p></div>}
        {h.jenis === 'bukan' && <div className="menunggu"><span className="keadaan-ikon"><Ikon nama="seru" besar={28} /></span><h2>{t.bukan}</h2><p>{t.bukanIsi}</p></div>}
        {h.jenis === 'tautan' && <>
          {asal?.bahaya && diperiksa === asal.teks && <p className="dari-pesan"><Ikon nama="seru" besar={22} /><span>{t.dariPesan}</span></p>}
          <div className={'nilai t-' + h.tingkat + (h.tingkat === 'rendah' && !h.resmi && !h.pemerintah ? ' belum-dikenal' : '')} key={diperiksa}>
            <Meter skor={h.skor} tingkat={h.tingkat} dari={t.dari} />
            <div><h2>{h.resmi && h.tingkat === 'rendah' ? t.resmi(h.resmi) : h.pemerintah && h.tingkat === 'rendah' ? t.pemerintah : t.tingkat[h.tingkat].judul}</h2>
              <p>{h.resmi && h.tingkat === 'rendah' ? t.resmiIsi : h.pemerintah && h.tingkat === 'rendah' ? t.pemerintahIsi : t.tingkat[h.tingkat].isi}</p></div>
          </div>
          <div className="kartu bedah">
            <h3>{t.bedah}</h3>
            <p className="alamat-urai" key={diperiksa}>{h.bagian.map((x, i) => <span key={i} className={'u-' + x.jenis} style={{ animationDelay: `${i * 90}ms` }}>{potong(x.teks, 160)}</span>)}</p>
            <dl>{h.bagian.filter((x) => x.jenis !== 'skema').map((x, i) => <div key={i} className={'u-' + x.jenis}><dt>{t.nama[x.jenis]}</dt><dd>{potong(x.teks, 70)}</dd></div>)}</dl>
            {h.domain && <p><strong>{t.pemilik}: {potong(h.domain, 70)}.</strong> {t.pemilikIsi}</p>}
          </div>
          <div className="temuan-kotak">
            <h3>{t.alasan}</h3>
            {h.tanda.length === 0 ? <p>{t.takAda}</p>
              : <ul className="alasan">{h.tanda.map((x) => { const k = t.tanda[x.id]({ ...x, apa: x.apa && potong(x.apa, 60) }); return <li key={x.id} className={x.bobot >= 60 ? 'berat' : x.bobot >= 24 ? 'cukup' : 'ringan'}><span className="no" aria-hidden="true"><Ikon nama={x.id === 'asing' ? 'periksa' : 'seru'} besar={18} /></span><div><strong>{k.judul}</strong><p>{k.isi}</p></div></li> })}</ul>}
          </div>
          <div className="kartu cara-pasti">
            <h3>{t.langkahJudul}</h3>
            <ol className="urutan">{t.langkah.map((x) => <li key={x}>{x}</li>)}</ol>
            {resmi && <p className="alamat-resmi"><Ikon nama="verifikasi" besar={22} /><strong>{t.langkahResmi(resmi)}</strong></p>}
          </div>
          {h.tingkat !== 'rendah' && <a className="tombol" href="#/lapor">{t.lihatLapor}</a>}
          <p className="catatan">{t.batas}</p>
        </>}
      </section>
    </div>
  )
}

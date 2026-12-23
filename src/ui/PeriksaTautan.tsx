import { useMemo, useRef, useState } from 'react'
import { CONTOH_TAUTAN } from '../data/contoh.ts'
import { JUMLAH_DIBUKA, JUMLAH_DOMAIN, MEREK } from '../data/domain.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { gerakTenang } from '../lib/gerak.ts'
import { bunyi } from '../lib/suara.ts'
import { merekTanpaPembanding, periksaTempelan, pratinjauPendek, type HasilTautan, type Vonis } from '../lib/tautan.ts'
import { Ikon } from './Ikon.tsx'
import type { Titipan } from './Periksa.tsx'

const potong = (t: string, n: number) => (t.length > n ? t.slice(0, n) + '…' : t)
const IKON: Record<Vonis, string> = { resmi: 'verifikasi', hati: 'seru', bahaya: 'silang' }
const VONIS: Vonis[] = ['resmi', 'hati', 'bahaya']
type Tautan = Extract<HasilTautan, { jenis: 'tautan' }>

/** Alasan singkat di judul "hati-hati", supaya pengguna langsung tahu apa yang belum jelas. */
const sebabHati = (h: Tautan) => (h.pendek ? 'pendek' : h.tanda.some((x) => x.id === 'obrolan') ? 'obrolan' : h.tanda.some((x) => x.id === 'numpang') ? 'numpang' : h.resmi || h.pemerintah ? 'resmi' : h.ditiru ? 'merek' : 'asing')

/** Vonis tiga tingkat. Tingkat yang berlaku selalu ditulis dan ditandai, jadi tidak bergantung pada warna. */
function PapanVonis({ h }: { h: Tautan }) {
  const { T } = useBahasa()
  const t = T.tautan
  const [judul, isi] = h.vonis === 'bahaya' ? [t.bahaya, t.bahayaIsi]
    : h.vonis === 'hati' ? [t.hati[sebabHati(h)], t.hatiIsi]
      : h.resmi ? [t.resmi(h.resmi), t.resmiIsi] : [t.pemerintah, t.pemerintahIsi]
  return (
    <div className={'papan-vonis v-' + h.vonis}>
      <div className="vonis-kepala"><span className="vonis-ikon"><Ikon nama={IKON[h.vonis]} besar={34} /></span><div><h2>{judul}</h2><p>{isi}</p></div></div>
      <ol className="vonis-skala" aria-label={t.vonis}>{VONIS.map((v) => <li key={v} className={v === h.vonis ? 'kini' : ''} aria-current={v === h.vonis ? 'step' : undefined}><i />{t.skala[v]}</li>)}</ol>
      {h.vonis !== 'resmi' && <div className="vonis-kuat"><p>{t.kekuatan(h.skor)}</p><span aria-hidden="true"><i style={{ width: `${Math.max(3, h.skor)}%` }} /></span></div>}
    </div>
  )
}

export function PeriksaTautan({ awal }: { awal?: Titipan }) {
  const { T } = useBahasa()
  const t = T.tautan
  // Diingat sekali saat layar dibuka, karena titipannya langsung dikosongkan
  const [asal] = useState(awal)
  const [teks, setTeks] = useState(asal?.teks ?? '')
  const [diperiksa, setDiperiksa] = useState(asal?.teks ?? '')
  const hasilRef = useRef<HTMLElement>(null)
  const { hasil: h, jumlah } = useMemo(() => periksaTempelan(diperiksa), [diperiksa])
  const jalankan = (x: string) => {
    bunyi('ketuk'); setDiperiksa(x)
    requestAnimationFrame(() => requestAnimationFrame(() => hasilRef.current?.scrollIntoView({ behavior: gerakTenang() ? 'auto' : 'smooth', block: 'nearest' })))
  }
  const merek = h.jenis === 'tautan' ? (h.vonis !== 'resmi' && h.ditiru) || MEREK.find((m) => m.nama === h.resmi) : undefined
  const tanpaPembanding = merekTanpaPembanding(h)
  const pratinjau = h.jenis === 'tautan' && h.pendek ? pratinjauPendek(h.domain, h.bagian.find((x) => x.jenis === 'jalur')?.teks ?? '') : undefined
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
          {jumlah > 1 && <p className="info">{t.banyak(jumlah)}</p>}
          <PapanVonis h={h} key={diperiksa} />
          {merek && h.vonis !== 'resmi' && (
            <div className="kartu banding">
              <h3>{t.banding.judul(merek.nama)}</h3>
              <div className="banding-dua">
                <div className="ini"><span>{t.banding.ini}</span><strong>{potong(h.domain, 60)}</strong></div>
                <div className="asli"><span>{t.banding.asli}</span><strong>{merek.domain.join(', ')}</strong></div>
              </div>
              <a className="tombol buka-resmi" href={'https://' + merek.buka} target="_blank" rel="noopener noreferrer"><Ikon nama="verifikasi" besar={20} />{t.banding.buka(merek.domain[0])}</a>
              <p className="catatan">{t.banding.ket}</p>
            </div>
          )}
          {tanpaPembanding && <div className="kartu tanpa-banding"><h3>{t.tanpaBanding.judul(tanpaPembanding)}</h3><p>{t.tanpaBanding.isi(tanpaPembanding)}</p></div>}
          <div className="kartu bedah">
            <h3>{t.bedah}</h3>
            <p className="alamat-urai" key={diperiksa}>{h.bagian.map((x, i) => <span key={i} className={'u-' + x.jenis} style={{ animationDelay: `${i * 90}ms` }}>{potong(x.teks, 160)}</span>)}</p>
            <dl>{h.bagian.map((x, i) => <div key={i} className={'u-' + x.jenis}><dt>{t.nama[x.jenis]}</dt><dd>{potong(x.jenis === 'domain' ? h.domain : x.teks, 70)}</dd></div>)}</dl>
            {h.domain && <p><strong>{t.pemilik}: {potong(h.domain, 70)}.</strong> {t.pemilikIsi}</p>}
            {h.tujuan && <p className="tujuan"><strong>{t.tujuan}</strong> <span>{potong(h.tujuan, 120)}</span></p>}
          </div>
          <div className="temuan-kotak">
            <h3>{t.alasan}</h3>
            {h.tanda.length === 0 ? <p>{t.takAda}</p>
              : <ul className="alasan">{h.tanda.map((x) => { const k = t.tanda[x.id]({ ...x, apa: x.apa && potong(x.apa, 60) }); return <li key={x.id} className={x.bobot >= 58 ? 'berat' : x.bobot >= 24 ? 'cukup' : 'ringan'}><span className="no" aria-hidden="true"><Ikon nama={x.id === 'asing' ? 'periksa' : 'seru'} besar={18} /></span><div><strong>{k.judul}</strong><p>{k.isi}</p></div></li> })}</ul>}
          </div>
          {h.pendek && (
            <div className="kartu cara-pasti">
              <h3>{t.pendekKartu.judul}</h3><p>{t.pendekKartu.isi}</p>
              <ol className="urutan">{t.pendekKartu.langkah.map((x) => <li key={x}>{x}</li>)}</ol>
              {pratinjau && <p className="pratinjau">{t.pendekKartu.intip} <strong>{potong(pratinjau, 80)}</strong></p>}
            </div>
          )}
          {!h.pendek && <div className="kartu cara-pasti">
            <h3>{t.langkahJudul}</h3>
            <ol className="urutan">{t.langkah.map((x) => <li key={x}>{x}</li>)}</ol>
            {merek && h.vonis === 'resmi' && <a className="tombol buka-resmi" href={'https://' + merek.buka} target="_blank" rel="noopener noreferrer"><Ikon nama="verifikasi" besar={20} />{t.banding.buka(merek.domain[0])}</a>}
          </div>}
          {h.vonis === 'bahaya' && <a className="tombol" href="#/lapor">{t.lihatLapor}</a>}
          <p className="catatan">{t.batas(JUMLAH_DOMAIN, JUMLAH_DIBUKA)}</p>
        </>}
      </section>
    </div>
  )
}

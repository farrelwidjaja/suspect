import { useEffect, useMemo, useRef, useState } from 'react'
import { ATURAN_INGGRIS } from '../data/aturan.en.ts'
import { GABUNGAN_EN } from '../data/ai.ts'
import { CONTOH } from '../data/contoh.ts'
import { kenaliBahasa, useBahasa } from '../lib/bahasa.ts'
import { periksa } from '../lib/deteksi.ts'
import { gerakTenang } from '../lib/gerak.ts'
import { muatModel, type BahasaModel, type Model } from '../lib/model.ts'
import { bunyi } from '../lib/suara.ts'
import { BobotKata } from './BobotKata.tsx'
import { Ikon } from './Ikon.tsx'
import { Meter } from './Meter.tsx'
import { PeriksaTautan } from './PeriksaTautan.tsx'
import { PetaKata } from './PetaKata.tsx'
import { tulisMs } from './PindaiAi.tsx'
import { Sorot } from './Pesan.tsx'

/** Dihitung dari catatan peramban sendiri, bukan angka tetap. */
const permintaanKeluar = () => performance.getEntriesByType('resource').filter((r) => /^https?:/.test(r.name) && new URL(r.name).origin !== location.origin).length

/** Tautan pertama di pesan, untuk diteruskan ke pemeriksa tautan. */
const RE_TAUTAN = /https?:\/\/\S+|\b(?:[a-z0-9-]+\.)+[a-z]{2,}(?:\/\S*)?/i
export interface Titipan { teks: string; bahaya: boolean }
let titipan: Titipan | undefined

export function Periksa({ bagian }: { bagian?: string }) {
  const { T } = useBahasa()
  const tautan = bagian === 'tautan'
  const t = tautan ? T.tautan : T.cek
  const awal = titipan
  useEffect(() => { titipan = undefined }, [tautan])
  return (
    <main className="halaman periksa">
      <header className="halaman-kepala">
        <nav className="tab" aria-label={T.cek.tab.label}>
          <a href="#/periksa" aria-current={tautan ? undefined : 'page'}><Ikon nama="main" besar={20} />{T.cek.tab.pesan}</a>
          <a href="#/periksa/tautan" aria-current={tautan ? 'page' : undefined}><Ikon nama="tautan" besar={20} />{T.cek.tab.tautan}</a>
        </nav>
        <h1>{t.judul}</h1>
        <p className="pembuka">{t.pembuka}</p>
      </header>
      {tautan ? <PeriksaTautan awal={awal} /> : <PeriksaPesan />}
    </main>
  )
}

function PeriksaPesan() {
  const { b, T } = useBahasa()
  const t = T.cek
  const [teks, setTeks] = useState('')
  const [diperiksa, setDiperiksa] = useState('')
  const hasilRef = useRef<HTMLElement>(null)
  // Model bahasa tampilan dimuat lebih dulu, lalu model bahasa satunya, supaya keduanya tetap bekerja kalau internet diputus.
  const [model, setModel] = useState<Partial<Record<BahasaModel, Model | null>>>({})
  const dikenali = useMemo(() => kenaliBahasa(diperiksa), [diperiksa])
  // Pesan campuran bisa salah dikenali, jadi pengguna boleh menggantinya. Pilihannya hanya berlaku untuk pesan ini.
  const [dipilih, setDipilih] = useState<BahasaModel>()
  const bahasa = dipilih ?? dikenali
  const perlu = diperiksa && bahasa !== 'lain' ? bahasa : b
  useEffect(() => { muatModel(perlu).then((m) => setModel((x) => ({ ...x, [perlu]: m })), () => setModel((x) => ({ ...x, [perlu]: null }))).then(() => muatModel(perlu === 'en' ? 'id' : 'en')).catch(() => {}) }, [perlu])
  const asing = bahasa === 'lain', siap = asing ? null : model[bahasa]
  const [n, h, ms] = useMemo(() => {
    if (!diperiksa || siap === undefined) return [null, null, 0] as const
    const awal = performance.now()
    const n = siap ? siap.nilai(diperiksa) : null
    const h = periksa(diperiksa, n?.peluang, bahasa)
    return [n, h, performance.now() - awal] as const
  }, [diperiksa, siap, bahasa])
  const adaTautan = h && diperiksa.match(RE_TAUTAN)?.[0].replace(/[.,;:!?)]+$/, '')
  const aturan = (id: string, asal: { judul: string; kenapa: string }) => (b === 'en' ? ATURAN_INGGRIS[id] : asal)
  const arti = CONTOH[b === 'en' ? 'id' : 'en'].find((c) => c.teks === teks)?.arti
  const jalankan = (x: string) => {
    bunyi('ketuk')
    setDipilih(undefined)
    setDiperiksa(x.trim())
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const halus = !gerakTenang()
      hasilRef.current?.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'nearest' })
    }))
  }
  return (
      <div className="periksa-kolom">
        <form onSubmit={(e) => { e.preventDefault(); if (teks.trim()) jalankan(teks) }}>
          <label htmlFor="pesan">{t.isi}</label>
          <textarea id="pesan" rows={7} value={teks} maxLength={5000} onChange={(e) => setTeks(e.target.value)} placeholder={t.tempat} />
          {arti && <p className="arti"><strong>{t.arti}:</strong> {arti}</p>}
          <div className="baris-tombol">
            <button type="submit" className="tombol utama" disabled={!teks.trim()}>{t.tombol}</button>
            {teks && <button type="button" className="tombol polos" onClick={() => { setTeks(''); setDiperiksa('') }}>{t.kosongkan}</button>}
          </div>
          <p className="coba">{t.coba}</p>
          {(b === 'en' ? ['en', 'id'] as const : ['id', 'en'] as const).map((k) => (
            <div key={k} className="contoh-kelompok" role="group" aria-label={t.kelompok[k]}>
              <p>{t.kelompok[k]}</p>
              <div className="contoh-pesan">{CONTOH[k].map((c) => <button key={c.nama.id} type="button" className="tombol tipis" onClick={() => { setTeks(c.teks); jalankan(c.teks) }}>{c.nama[b]}</button>)}</div>
            </div>
          ))}
        </form>
        <section ref={hasilRef} aria-live="polite" className="periksa-hasil">
          {!h && <div className="menunggu"><span className="keadaan-ikon"><Ikon nama="periksa" besar={28} /></span><h2>{t.menungguJudul}</h2><p>{diperiksa ? t.memuat : t.menunggu}</p></div>}
          {h && <div className="jalur">
            <p><Ikon nama="ai" besar={20} /><span>{!asing && !n ? t.jalurTanpaAi : t.jalur[bahasa]}</span></p>
            <div className="ganti-bahasa" role="group" aria-labelledby="ganti-bahasa">
              <span id="ganti-bahasa">{t.ganti}</span>
              {(b === 'en' ? ['en', 'id'] as const : ['id', 'en'] as const).map((k) => <button key={k} type="button" aria-pressed={bahasa === k} onClick={() => { bunyi('ketuk'); setDipilih(k) }}>{t.gantiKe[k]}</button>)}
            </div>
          </div>}
          {h && asing && <div className="nilai t-asing"><h2>{t.asingJudul}</h2><p>{t.asingIsi}</p><p><strong>{h.temuan.length ? t.asingAda(h.temuan.length) : t.asingKosong}</strong></p></div>}
          {h && !asing && <>
            <div className={'nilai t-' + h.tingkat} key={bahasa + diperiksa}>
              <Meter skor={h.skor} tingkat={h.tingkat} dari={t.dari} />
              <div><h2>{h.skor > 0 ? t.tingkat[h.tingkat].judul : t.takAda}</h2>
                <p>{t.tingkat[h.tingkat].isi}</p></div>
            </div>
            {bahasa === 'en' && n && h.tingkat !== 'tinggi' && <div className="ingat-inggris"><Ikon nama="seru" besar={24} /><p><strong>{t.ingatJudul}</strong> {t.ingat(GABUNGAN_EN.penipuan - GABUNGAN_EN.ditandai, GABUNGAN_EN.penipuan)}</p></div>}
            <div className="pendapat">
              <h3>{t.pendapat}</h3>
              {n && <div className="peta-kotak" key={'p' + bahasa + diperiksa}>
                <i className="sinar" aria-hidden="true" />
                <h4>{t.peta}</h4>
                <PetaKata teks={diperiksa} peta={n.peta} bahasa={perlu} />
                <p className="peta-arti"><span className="turun"><i />{t.petaArti[0]}</span><span className="naik"><i />{t.petaArti[1]}</span></p>
                <p className="catatan">{t.petaCatatan}</p>
                <p className="pindai-waktu"><Ikon nama="kilat" besar={18} />{t.waktu(tulisMs(ms, b))}</p>
              </div>}
              {n ? <>
                <p>{t.peluang}<strong>{Math.min(99, Math.max(1, Math.round(n.peluang * 100)))}%</strong>{n.peluang >= 0.5 ? t.peluangTinggi : t.peluangRendah}</p>
                {n.kata.length > 0 && <><BobotKata kata={n.kata} bahasa={perlu} /><p className="catatan">{t.bobot} <a href="#/ai">{t.bobotAngka}</a>.</p></>}
              </> : <p>{t.gagal}</p>}
              {n && <p className="lokal"><Ikon nama="verifikasi" besar={22} /><span>{t.lokal} {t.permintaan(permintaanKeluar())}</span></p>}
            </div>
          </>}
          {h && (!asing || h.temuan.length > 0) && (
            <div className="temuan-kotak">
              <h3>{t.temuan}</h3>
              <p className="gelembung sorot" lang={asing ? undefined : bahasa}>{h.potong.map((p, i) => p.nomor ? <Sorot key={i} teks={p.teks} nomor={p.nomor} /> : <span key={i}>{p.teks}</span>)}</p>
              {h.temuan.length > 0
                ? <ol className="temuan">{h.temuan.map((x) => { const a = aturan(x.aturan.id, x.aturan); return <li key={x.aturan.id}><span className="no" aria-hidden="true">{x.nomor}</span>{' '}<div><strong>{a.judul}</strong>{' '}<p>{a.kenapa}</p></div></li> })}</ol>
                : <p>{h.skor > 0 ? t.tanpaTemuan : t.takAda + '.'}</p>}
            </div>
          )}
          {h && <>
            {adaTautan && <a className="tombol" href="#/periksa/tautan" onClick={() => { titipan = { teks: adaTautan, bahaya: asing ? h.temuan.length > 0 : h.tingkat !== 'rendah' } }}><Ikon nama="tautan" besar={20} />{t.keTautan}</a>}
            {(asing ? h.temuan.length > 0 : h.tingkat !== 'rendah') && <a className="tombol" href="#/lapor">{t.lihatLapor}</a>}
            <p className="catatan">{asing ? t.asingBatas : t.catatan}</p>
          </>}
        </section>
      </div>
  )
}

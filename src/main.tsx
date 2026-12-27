import { Component, StrictMode, useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import './gaya.css'
import { aturSuara, suaraNyala } from './lib/suara.ts'
import { KonteksBahasa, bacaBahasa, isiBahasa, simpanBahasa, useBahasa, type Bahasa } from './lib/bahasa.ts'
import { muatModel } from './lib/model.ts'
import { halusi, useJawaban, useRute } from './lib/simpan.ts'
import { SKENARIO } from './data/skenario.ts'
import { Beranda } from './ui/Beranda.tsx'
import { Main } from './ui/Main.tsx'
import { Hasil } from './ui/Hasil.tsx'
import { Lapor } from './ui/Lapor.tsx'
import { Periksa } from './ui/Periksa.tsx'
import { TentangAi } from './ui/TentangAi.tsx'
import { Ikon } from './ui/Ikon.tsx'

const NAV = ['main', 'periksa', 'lapor', 'ai'] as const

/** Kalau ada bagian yang gagal, pengunjung mendapat penjelasan dan jalan keluar, bukan layar putih. */
class Penjaga extends Component<{ children: ReactNode }, { galat: boolean }> {
  static contextType = KonteksBahasa
  declare context: ReturnType<typeof isiBahasa>
  state = { galat: false }
  static getDerivedStateFromError() { return { galat: true } }
  render() {
    if (!this.state.galat) return this.props.children
    const t = this.context.T.galat
    return (
      <main className="halaman"><div className="keadaan"><span className="keadaan-ikon"><Ikon nama="seru" besar={30} /></span><h1>{t.judul}</h1><p>{t.isi}</p>
        <button type="button" className="tombol utama" onClick={() => location.reload()}>{t.tombol}</button></div></main>
    )
  }
}

function PilihBahasa({ ganti }: { ganti: (b: Bahasa) => void }) {
  const { b, T } = useBahasa()
  return (
    <div className="bahasa" role="group" aria-label={T.pilihBahasa}>
      {(['id', 'en'] as const).map((x) => (
        <button key={x} type="button" lang={x} aria-pressed={b === x} aria-label={x === 'id' ? 'Bahasa Indonesia' : 'English'} onClick={() => ganti(x)}>{x.toUpperCase()}</button>
      ))}
    </div>
  )
}

function App() {
  const rute = useRute()
  const { jawaban, jawab, ulang } = useJawaban()
  const [bagian, id] = rute.split('/')
  const [suara, setSuara] = useState(suaraNyala)
  const [bahasa, setBahasa] = useState(bacaBahasa)
  const isi = useMemo(() => isiBahasa(bahasa), [bahasa])
  const { T } = isi
  const ganti = useCallback((b: Bahasa) => { simpanBahasa(b); halusi(() => setBahasa(b)) }, [])

  useEffect(() => {
    document.documentElement.lang = bahasa
    document.title = (T.judulHalaman[bagian] ? T.judulHalaman[bagian] + ' | ' : '') + T.judulSitus
    document.querySelector('meta[name=description]')?.setAttribute('content', T.deskripsi)
  }, [bagian, bahasa, T])

  // Di layar lebar kotak masuk langsung menampilkan pesan pertama yang belum dijawab.
  useEffect(() => {
    if (bagian === 'main' && !id && matchMedia('(min-width: 900px)').matches) {
      const s = SKENARIO.find((x) => !jawaban[x.id])
      if (s) history.replaceState(null, '', '#/main/' + s.id), dispatchEvent(new HashChangeEvent('hashchange'))
    }
  }, [bagian, id, jawaban])

  // Adegan 3D dan model AI diunduh saat peramban senggang, supaya siap sebelum dibutuhkan tanpa menahan tampilan pertama.
  useEffect(() => {
    const siapkan = () => { void import('./three/adegan.ts').catch(() => {}); void muatModel(bacaBahasa()).catch(() => {}) }
    if (!('requestIdleCallback' in window)) { const t = setTimeout(siapkan, 1500); return () => clearTimeout(t) }
    const t = requestIdleCallback(siapkan, { timeout: 4000 })
    return () => cancelIdleCallback(t)
  }, [])

  return (
    <KonteksBahasa.Provider value={isi}>
      <a className="lewati" href="#isi" onClick={(e) => { e.preventDefault(); const m = document.querySelector<HTMLElement>('main'); m?.setAttribute('tabindex', '-1'); m?.focus() }}>{T.langsungKeIsi}</a>
      <header className="atas">
        <a href="#/" className="merek"><img src="./logo-216.webp" alt="" width="34" height="34" />SUSPECT</a>
        <nav aria-label={T.menu}>
          {NAV.map((n) => <a key={n} href={'#/' + n} aria-current={bagian === n || (n === 'main' && bagian === 'hasil') ? 'page' : undefined}><Ikon nama={n} /><span>{T[n]}</span></a>)}
        </nav>
        <div className="atas-kanan">
          <PilihBahasa ganti={ganti} />
          <button type="button" className="suara" aria-pressed={suara} aria-label={suara ? T.matikanSuara : T.nyalakanSuara} onClick={() => { aturSuara(!suara); setSuara(!suara) }}><Ikon nama={suara ? 'suara' : 'senyap'} /></button>
        </div>
      </header>
      <Penjaga key={bagian}>
        {bagian === 'main' ? <Main id={id} jawaban={jawaban} jawab={jawab} />
          : bagian === 'hasil' ? <Hasil jawaban={jawaban} ulang={ulang} />
          : bagian === 'lapor' ? <Lapor />
          : bagian === 'periksa' ? <Periksa bagian={id} />
          : bagian === 'ai' ? <TentangAi />
          : <Beranda dijawab={Object.keys(jawaban).length} />}
      </Penjaga>
    </KonteksBahasa.Provider>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

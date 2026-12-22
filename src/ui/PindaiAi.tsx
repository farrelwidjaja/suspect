import { useEffect, useMemo, useRef, useState } from 'react'
import { CONTOH } from '../data/contoh.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { gerakTenang } from '../lib/gerak.ts'
import { muatModel, type Model } from '../lib/model.ts'
import { Ikon } from './Ikon.tsx'
import { Meter } from './Meter.tsx'
import { PetaKata } from './PetaKata.tsx'

export const tulisMs = (ms: number, b: string) => Math.max(0.1, ms).toFixed(1).replace('.', b === 'en' ? '.' : ',')

/** Peragaan di layar pembuka. Ini model yang sama dengan di layar Periksa, dihitung sungguhan setiap kali contohnya berganti. */
export function PindaiAi() {
  const { b, T } = useBahasa()
  const t = T.beranda.pindai
  const [model, setModel] = useState<Model>()
  const contohku = CONTOH[b]
  const [ke, setKe] = useState(1)
  const [terlihat, setTerlihat] = useState(false)
  const kotak = useRef<HTMLElement>(null)
  useEffect(() => { let batal = false; setModel(undefined); muatModel(b).then((m) => { if (!batal) setModel(m) }, () => {}); return () => { batal = true } }, [b])
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setTerlihat(e.isIntersecting), { threshold: 0.35 })
    io.observe(kotak.current!)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!terlihat || !model || gerakTenang()) return
    const id = setInterval(() => { if (!document.hidden) setKe((k) => (k + 1) % contohku.length) }, 7500)
    return () => clearInterval(id)
  }, [terlihat, model, ke])
  const contoh = contohku[ke]
  const hasil = useMemo(() => {
    if (!model) return
    const awal = performance.now(), n = model.nilai(contoh.teks)
    return { n, ms: performance.now() - awal }
  }, [model, contoh])
  const persen = hasil ? Math.min(99, Math.max(1, Math.round(hasil.n.peluang * 100))) : 0
  return (
    <section ref={kotak} className={'pindai' + (terlihat && hasil ? ' jalan' : '')} aria-labelledby="pindai-judul">
      <div className="pindai-kata">
        <h2 id="pindai-judul">{t.judul}</h2>
        <p>{t.isi}</p>
        <a className="tombol utama" href="#/periksa">{t.coba}</a>
      </div>
      <div className="pindai-layar">
        <div className="pindai-pesan" key={b + ke}>
          <i className="sinar" aria-hidden="true" />
          {hasil ? <PetaKata teks={contoh.teks} peta={hasil.n.peta} bahasa={b} jeda={34} /> : <p className="peta">{contoh.teks}</p>}
        </div>
        <div className="pindai-bawah">
          <Meter skor={persen} tingkat="ai" satuan="%" dari={t.peluang} />
          <div>
            <p className="pindai-waktu"><Ikon nama="kilat" besar={18} />{hasil ? t.waktu(tulisMs(hasil.ms, b)) : ' '}</p>
            <button type="button" className="tombol-gelap" onClick={() => setKe((ke + 1) % contohku.length)}>{t.lagi}<Ikon nama="lanjut" besar={18} /></button>
          </div>
        </div>
      </div>
    </section>
  )
}

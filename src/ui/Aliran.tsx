import { useEffect, useRef, useState } from 'react'
import type { Langkah } from '../data/skenario.ts'
import { rupiah } from '../data/skenario.ts'
import type { Adegan, Bingkai, Simpul } from '../three/adegan.ts'
import { bunyi } from '../lib/suara.ts'
import { useHitung } from '../lib/gerak.ts'
import { Ikon } from './Ikon.tsx'

const NAMA: Record<Simpul, string> = { ponsel: 'Ponselmu', server: 'Server penipu', rekening: 'Rekening penipu', kontak: 'Kontakmu' }
const RUTE_TEKS = {
  data: 'Data keluar dari ponselmu', uang: 'Uang keluar dari ponselmu',
  kendali: 'Penipu masuk ke ponselmu', sebar: 'Menyebar ke kontakmu', tahan: 'Serangan tertahan',
} as const

export function Aliran({ langkah, contoh = false }: { langkah: Langkah[]; contoh?: boolean }) {
  const wadah = useRef<HTMLDivElement>(null)
  const label = useRef<Partial<Record<Simpul | 'muatan', HTMLSpanElement | null>>>({})
  const adegan = useRef<Adegan | null>(null)
  const [kini, setKini] = useState(0)
  const [gagal, setGagal] = useState(false)
  const [siap, setSiap] = useState(false)

  useEffect(() => {
    let batal = false
    let lepas = () => {}
    const el = wadah.current!
    const tenang = matchMedia('(prefers-reduced-motion: reduce)').matches
    const taruh = (b: Bingkai) => {
      const lebar = el.clientWidth
      for (const [n, p] of [...Object.entries(b.simpul), ['muatan', b.muatan]] as [Simpul | 'muatan', Bingkai['muatan']][]) {
        const s = label.current[n]
        if (!s) continue
        const separuh = s.offsetWidth / 2 + 6
        const x = Math.min(lebar - separuh, Math.max(separuh, p.x))
        s.style.transform = `translate(${x.toFixed(1)}px, ${Math.max(30, p.y - (n === 'muatan' ? 20 : 0)).toFixed(1)}px) translate(-50%, -100%)`
        s.style.opacity = p.tampak ? '1' : '0'
      }
    }
    setGagal(false)
    import('../three/adegan.ts').then(({ Adegan }) => {
      if (batal) return
      let a: Adegan
      try { a = new Adegan(el, tenang, taruh, (i) => { setKini(i); if (!contoh) bunyi(langkah[i].jenis) }, contoh) } catch { setGagal(true); return }
      adegan.current = a
      a.ukur()
      setSiap(true)
      a.mainkan(langkah)
      const ro = new ResizeObserver(() => a.ukur())
      ro.observe(el)
      let terlihat = true
      const atur = () => (terlihat && !document.hidden ? a.mulai() : a.jeda())
      const io = new IntersectionObserver(([e]) => { terlihat = e.isIntersecting; atur() })
      io.observe(el)
      document.addEventListener('visibilitychange', atur)
      lepas = () => { ro.disconnect(); io.disconnect(); document.removeEventListener('visibilitychange', atur); a.tutup(); adegan.current = null }
    }).catch(() => { if (!batal) setGagal(true) })
    return () => { batal = true; lepas() }
  }, [langkah, contoh])

  const l = langkah[kini] ?? langkah[0]
  const total = langkah.slice(0, kini + 1).reduce((n, x) => n + (x.rugi ?? 0), 0)
  const rugi = useHitung(total)

  return (
    <figure className={'aliran' + (contoh ? ' aliran-contoh' : '')}>
      <div className="panggung">
        <div ref={wadah} className="kanvas" role="img" aria-label={`Animasi aliran serangan: ${langkah.map((x) => x.teks).join(' ')}`} />
        {!gagal && siap && (
          <div className="label-3d" aria-hidden="true">
            {(Object.keys(NAMA) as Simpul[]).map((n) => (
              <span key={n} ref={(e) => { label.current[n] = e }} className={'lb lb-' + n}>{NAMA[n]}</span>
            ))}
            <span ref={(e) => { label.current.muatan = e }} className={'lb lb-muatan j-' + l.jenis}>{l.label}</span>
          </div>
        )}
        {gagal && (
          <div className="datar">
            <span className="lb">Ponselmu</span>
            <span className={'lb lb-muatan j-' + l.jenis}>{l.label}</span>
            <span className="lb lb-server">{l.jenis === 'tahan' ? 'Ponselmu aman' : l.jenis === 'uang' ? NAMA.rekening : l.jenis === 'sebar' ? NAMA.kontak : NAMA.server}</span>
          </div>
        )}
        {!contoh && total > 0 && <p className="rugi">Uang simulasi hilang <strong>{rupiah(rugi)}</strong></p>}
      </div>
      {contoh ? (
        <figcaption><strong>{RUTE_TEKS[l.jenis]}.</strong> {l.teks}</figcaption>
      ) : (
        <figcaption>
          <ol className="langkah">
            {langkah.map((x, i) => (
              <li key={i}>
                <button type="button" className={i === kini ? 'kini' : ''} aria-current={i === kini ? 'step' : undefined}
                  onClick={() => { setKini(i); adegan.current?.lompat(i) }}>
                  <span className={'no j-' + x.jenis}>{i + 1}</span>
                  <span><strong>{RUTE_TEKS[x.jenis]}</strong>{x.teks}</span>
                </button>
              </li>
            ))}
          </ol>
          {!gagal && (
            <button type="button" className="tombol tipis" onClick={() => { setKini(0); adegan.current?.mainkan(langkah) }}>
              <Ikon nama="ulang" /> Putar ulang
            </button>
          )}
        </figcaption>
      )}
    </figure>
  )
}

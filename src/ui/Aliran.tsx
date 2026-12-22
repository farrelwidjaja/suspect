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
  kendali: 'Penipu masuk ke ponselmu', sebar: 'Menyebar ke kontakmu', tahan: 'Serangan tertahan', tenang: 'Pesan asli sampai',
} as const

/** Tinggi muatan terhadap jalurnya, urut dari yang paling disukai: di bawah jalur, lalu di atasnya. */
const GESER = [40, -20, 76, -56, 112]

/**
 * Menempatkan label di atas kanvas. Label benda punya tempat tetap; label muatan mencari posisi
 * pertama yang tidak menutupi label lain, dan bertahan di sana selama masih lega.
 */
function penata(el: HTMLElement, label: Partial<Record<Simpul | 'muatan', HTMLSpanElement | null>>) {
  let pilih = 0
  return (b: Bingkai) => {
    const lebar = el.clientWidth, tinggi = el.clientHeight
    const terisi: { l: number; r: number; t: number; b: number }[] = []
    const kotak = (s: HTMLElement, px: number, y: number) => {
      const w = s.offsetWidth, h = s.offsetHeight
      const x = Math.min(lebar - w / 2 - 6, Math.max(w / 2 + 6, px))
      return { x, l: x - w / 2, r: x + w / 2, t: y - h, b: y }
    }
    const bentrok = (k: { l: number; r: number; t: number; b: number }) =>
      terisi.some((q) => k.l < q.r + 4 && k.r > q.l - 4 && k.t < q.b + 3 && k.b > q.t - 3)
    const pasang = (s: HTMLElement, x: number, y: number, tampak: boolean) => {
      s.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
      s.style.opacity = tampak ? '1' : '0'
    }
    for (const [n, p] of Object.entries(b.simpul) as [Simpul, Bingkai['muatan']][]) {
      const s = label[n]
      if (!s) continue
      let k = kotak(s, p.x, Math.max(30, p.y))
      for (let i = 0; i < 4 && p.tampak && bentrok(k); i++) k = kotak(s, p.x, k.b + 10)
      if (p.tampak) terisi.push(k)
      pasang(s, k.x, k.b, p.tampak)
    }
    const m = label.muatan
    if (!m) return
    const coba = (i: number) => kotak(m, b.muatan.x, Math.min(tinggi - 44, Math.max(32, b.muatan.y + GESER[i])))
    if (bentrok(coba(pilih))) { const i = GESER.findIndex((_, i) => !bentrok(coba(i))); if (i >= 0) pilih = i }
    const k = coba(pilih)
    pasang(m, k.x, k.b, b.muatan.tampak && !bentrok(k))
  }
}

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
    const taruh = penata(el, label.current)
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
  const damai = l.jenis === 'tenang'
  // Di balik perisai, label penipu dibuat redup supaya pilihan aman tidak terlihat seperti alarm
  const nada = damai ? ' damai' : langkah.some((x) => x.jenis === 'tahan') ? ' reda' : ''
  const nama = { ...NAMA, server: damai ? 'Pengirim asli' : NAMA.server }
  const total = langkah.slice(0, kini + 1).reduce((n, x) => n + (x.rugi ?? 0), 0)
  const rugi = useHitung(total)

  return (
    <figure className={'aliran' + (contoh ? ' aliran-contoh' : '')}>
      <div className="panggung">
        <div ref={wadah} className="kanvas" role="img" aria-label={`${damai ? 'Animasi pesan asli' : 'Animasi aliran serangan'}: ${langkah.map((x) => x.teks).join(' ')}`} />
        {!gagal && siap && (
          <div className="label-3d" aria-hidden="true">
            {(Object.keys(NAMA) as Simpul[]).map((n) => (
              <span key={n} ref={(e) => { label.current[n] = e }} className={'lb lb-' + n + (n === 'ponsel' && !damai ? '' : nada)}>{nama[n]}</span>
            ))}
            <span ref={(e) => { label.current.muatan = e }} className={'lb lb-muatan j-' + l.jenis}>{l.label}</span>
          </div>
        )}
        {gagal && (
          <div className="datar">
            <span className="lb">Ponselmu</span>{' '}
            <span className={'lb lb-muatan j-' + l.jenis}>{l.label}</span>{' '}
            <span className={'lb lb-server' + (damai || l.jenis === 'tahan' ? ' damai' : '')}>{damai ? nama.server : l.jenis === 'tahan' ? 'Tidak ada yang keluar' : l.jenis === 'uang' ? NAMA.rekening : l.jenis === 'sebar' ? NAMA.kontak : NAMA.server}</span>
          </div>
        )}
        {!contoh && total > 0 && <p className="rugi">{'Uang simulasi hilang '}<strong>{rupiah(rugi)}</strong></p>}
      </div>
      {contoh ? (
        <figcaption><strong>{`${RUTE_TEKS[l.jenis]}.`}</strong>{` ${l.teks}`}</figcaption>
      ) : (
        <figcaption>
          <ol className="langkah">
            {langkah.map((x, i) => (
              <li key={i}>
                <button type="button" className={i === kini ? 'kini' : ''} aria-current={i === kini ? 'step' : undefined}
                  onClick={() => { setKini(i); adegan.current?.lompat(i) }}>
                  <span className={'no j-' + x.jenis}>{i + 1}</span>{' '}
                  <span><strong>{RUTE_TEKS[x.jenis]}</strong>{' '}{x.teks}</span>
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

import { useEffect, useRef, useState } from 'react'
import type { Langkah } from '../data/skenario.ts'
import { rupiah, useBahasa } from '../lib/bahasa.ts'
import type { Adegan, Bingkai, Simpul } from '../three/adegan.ts'
import { bunyi } from '../lib/suara.ts'
import { gerakTenang, useHitung } from '../lib/gerak.ts'
import { Ikon } from './Ikon.tsx'

const SIMPUL: Simpul[] = ['ponsel', 'server', 'rekening', 'kontak']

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
      const y = Math.max(34, p.y)
      let k = kotak(s, p.x, y)
      // Kalau bertabrakan, coba naik dulu karena bendanya ada di bawah, lalu turun
      if (p.tampak && bentrok(k)) for (const d of [-12, -24, -36, -48, 12, 24, 36, 48, 60]) { if (y + d < 34) continue; const c = kotak(s, p.x, y + d); if (!bentrok(c)) { k = c; break } }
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

export function Aliran({ langkah, contoh = false, judul }: { langkah: Langkah[]; contoh?: boolean; judul?: string }) {
  const { b, T } = useBahasa()
  const t = T.adegan
  const wadah = useRef<HTMLDivElement>(null)
  const label = useRef<Partial<Record<Simpul | 'muatan', HTMLSpanElement | null>>>({})
  const adegan = useRef<Adegan | null>(null)
  const [kini, setKini] = useState(0)
  const [gagal, setGagal] = useState(false)
  const [siap, setSiap] = useState(false)
  // Ganti bahasa hanya mengganti tulisan. Adegan 3D-nya tidak perlu dibangun ulang.
  const alur = langkah.map((l) => l.jenis + (l.rugi ?? '')).join()
  const terbaru = useRef(langkah)
  terbaru.current = langkah

  useEffect(() => {
    let batal = false
    let lepas = () => {}
    const el = wadah.current!
    const tenang = gerakTenang()
    const taruh = penata(el, label.current)
    setGagal(false); setSiap(false); setKini(0)
    import('../three/adegan.ts').then(({ Adegan }) => {
      if (batal) return
      let a: Adegan
      try { a = new Adegan(el, tenang, taruh, (i) => { setKini(i); if (!contoh) bunyi(terbaru.current[i].jenis) }, contoh, contoh) } catch { setGagal(true); return }
      adegan.current = a
      a.ukur()
      setSiap(true)
      a.mainkan(terbaru.current)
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
  }, [alur, contoh])

  const l = langkah[kini] ?? langkah[0]
  const damai = l.jenis === 'tenang'
  // Di balik perisai, label penipu dibuat redup supaya pilihan aman tidak terlihat seperti alarm
  const nada = damai ? ' damai' : langkah.some((x) => x.jenis === 'tahan') ? ' reda' : ''
  const nama = { ponsel: t.ponsel, server: damai ? t.asli : t.server, rekening: t.rekening, kontak: t.kontak }
  const total = langkah.slice(0, kini + 1).reduce((n, x) => n + (x.rugi ?? 0), 0)
  const rugi = useHitung(total)

  return (
    <figure className={'aliran' + (contoh ? ' aliran-contoh' : '')}>
      <div className={'panggung' + (contoh ? '' : ' nada-' + l.jenis)} key="panggung">
        {!contoh && siap && (l.jenis === 'uang' || l.jenis === 'kendali' || l.jenis === 'tahan') && <i key={kini + l.jenis} className="kilat" aria-hidden="true" />}
        <div ref={wadah} className={'kanvas' + (siap ? ' siap' : '')} role="img" aria-label={`${damai ? t.animasiAsli : t.animasi}${langkah.map((x) => x.teks).join(' ')}`} />
        {!siap && !gagal && <p className="panggung-tunggu"><i /><i /><i /><span>{t.siapkan}</span></p>}
        {!gagal && siap && (
          <div className="label-3d" aria-hidden="true">
            {SIMPUL.map((n) => (
              <span key={n} ref={(e) => { label.current[n] = e }} className={'lb lb-' + n + (n === 'ponsel' && !damai ? '' : nada)}>{nama[n]}</span>
            ))}
            <span ref={(e) => { label.current.muatan = e }} className={'lb lb-muatan j-' + l.jenis}>{l.label}</span>
          </div>
        )}
        {gagal && (
          <div className="datar">
            <div className="datar-alur">
              <span className="lb">{t.ponsel}</span>
              <span className={'lb lb-muatan j-' + l.jenis}>{l.label}</span>
              <span className={'lb lb-server' + (damai || l.jenis === 'tahan' ? ' damai' : '')}>{damai ? t.asli : l.jenis === 'tahan' ? t.takKeluar : l.jenis === 'uang' ? t.rekening : l.jenis === 'sebar' ? t.kontak : t.server}</span>
            </div>
            <p>{t.datar}</p>
          </div>
        )}
        {!contoh && total > 0 && <p className="rugi"><span>{t.hilang}</span>{' '}<strong>{rupiah(rugi, b)}</strong></p>}
        {!contoh && siap && !gagal && <p className="petunjuk" aria-hidden="true"><Ikon nama="putar" besar={18} />{t.geser}</p>}
        {contoh && (
          <figcaption className="takarir">
            <p className="takarir-judul">{judul}</p>
            <p key={kini} className="takarir-isi"><strong>{`${t.rute[l.jenis]}.`}</strong>{` ${l.teks}`}</p>
            <div className="takarir-langkah" aria-hidden="true">{langkah.map((_, i) => <i key={i} className={i === kini ? 'kini' : i < kini ? 'lewat' : ''} />)}</div>
          </figcaption>
        )}
      </div>
      {!contoh && (
        <figcaption>
          <ol className="langkah">
            {langkah.map((x, i) => (
              <li key={i}>
                <button type="button" className={i === kini ? 'kini' : ''} aria-current={i === kini ? 'step' : undefined}
                  onClick={() => { setKini(i); adegan.current?.lompat(i) }}>
                  <span className={'no j-' + x.jenis}>{i + 1}</span>{' '}
                  <span><strong>{t.rute[x.jenis]}</strong>{' '}{x.teks}</span>
                </button>
              </li>
            ))}
          </ol>
          {!gagal && (
            <button type="button" className="tombol tipis" onClick={() => { setKini(0); adegan.current?.mainkan(terbaru.current) }}>
              <Ikon nama="ulang" besar={20} /> {t.ulang}
            </button>
          )}
        </figcaption>
      )}
    </figure>
  )
}

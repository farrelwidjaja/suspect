import { useRef, useState } from 'react'
import { KRITIS } from '../data/kritis.ts'
import type { Skenario } from '../data/skenario.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { Ikon } from './Ikon.tsx'
import { Pesan } from './Pesan.tsx'

/** Tanda bahaya yang bisa diketuk. Yang dipilih menyala di pesannya, yang lain meredup. Di ponsel hanya satu penjelasan tampil, tepat di bawah pesannya. */
export function Tanda({ s }: { s: Skenario }) {
  const t = useBahasa().T.pesan
  const [aktif, setAktif] = useState(1)
  const geser = useRef<number>(undefined)
  const n = s.tanda.length
  const pilih = (x: number) => setAktif(((x - 1 + n) % n) + 1)
  return (
    <div className={'tanda-isi' + (s.asli ? ' wajar' : '')}>
      <div className="tanda-pesan"><Pesan s={s} tanda tunjuk={{ aktif, pilih }} /></div>
      <div className="tanda-rinci" onPointerDown={(e) => { geser.current = e.clientX }} onPointerUp={(e) => { const d = e.clientX - (geser.current ?? e.clientX); if (Math.abs(d) > 48 && e.pointerType !== 'mouse') pilih(aktif + (d < 0 ? 1 : -1)) }}>
        <p className="tanda-petunjuk">{t.ketukTanda}</p>
        <div className="tanda-tombol" role="group" aria-label={t.ketukTanda}>
          {s.tanda.map((_, i) => <button key={i} type="button" aria-pressed={aktif === i + 1} aria-label={t.tandaKe(i + 1, n)} onClick={() => pilih(i + 1)}>{i + 1}</button>)}
        </div>
        <ol>
          {s.tanda.map((x, i) => (
            <li key={i} className={aktif === i + 1 ? 'aktif' : ''}>
              <button type="button" aria-pressed={aktif === i + 1} onClick={() => pilih(i + 1)}>
                <span className="no" aria-hidden="true">{i + 1}</span>
                <span><strong>{x.judul}</strong>{' '}<span className="tanda-ket">{x.isi}</span></span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </div>
  )
}

/** Siasatnya, cara memastikannya, dan apa yang dilakukan kalau sudah telanjur. */
export function Kritis({ s }: { s: Skenario }) {
  const { b, T } = useBahasa()
  const t = T.pesan, k = KRITIS[b][s.id], m = t.berkas
  return (
    <div className="kritis">
      <section className="kr-kenapa"><h3><Ikon nama="topeng" besar={26} />{s.asli ? t.kenapaAsli : t.kenapa}</h3><p>{k.kenapa}</p></section>
      {s.lampiran?.jenis === 'berkas' && (
        <section className="kr-berkas"><h3>{m.judul}</h3>
          <p className="nama-berkas">{s.lampiran.nama.replace(/\.[^.]+$/, '')}<mark>{s.lampiran.nama.match(/\.[^.]+$/)![0]}</mark></p><p>{m.isi}</p>
          <ul>{[m.gambar, m.dokumen, m.aplikasi].map(([a, x], i) => <li key={a} className={i === 2 ? 'awas' : ''}><strong>{a}</strong>{' '}<span>{x}</span></li>)}</ul>
        </section>
      )}
      <section className="kr-cara"><h3><Ikon nama="verifikasi" besar={26} />{t.caraCek}</h3><ol>{k.cara.map((x) => <li key={x}>{x}</li>)}</ol></section>
      <section className="kr-telanjur"><h3><Ikon nama="darurat" besar={26} />{s.asli ? t.telanjurAsli : t.telanjur}</h3><ol>{k.telanjur.map((x) => <li key={x}>{x}</li>)}</ol></section>
    </div>
  )
}

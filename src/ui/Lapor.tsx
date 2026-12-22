import { KANAL, TIPS } from '../data/tips.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { Ikon } from './Ikon.tsx'

export function Tips() {
  const { b } = useBahasa()
  return <ul className="tips">{TIPS[b].map((t) => <li key={t.judul}><strong>{t.judul}</strong>{' '}<p>{t.isi}</p></li>)}</ul>
}

export function Kanal() {
  const { b, T } = useBahasa()
  return (
    <ul className="kanal">
      {KANAL.map((k) => (
        <li key={k.alamat} className={k.darurat ? 'darurat' : ''}>
          <p className="kapan">{k[b].kapan}</p>
          <a href={k.url} {...(k.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {k.url.startsWith('tel') && <Ikon nama="telepon" />}{k.url.startsWith('tel') ? T.laporan.telepon + k.alamat : k.alamat}
          </a>
          <p><strong>{k[b].nama}.</strong> {k[b].isi}</p>
        </li>
      ))}
    </ul>
  )
}

export function Lapor() {
  const t = useBahasa().T.laporan
  return (
    <main className="halaman">
      <header className="halaman-kepala"><h1>{t.judul}</h1><p className="pembuka">{t.pembuka}</p>{t.luar && <p className="info">{t.luar}</p>}</header>
      <Kanal />
      <section>
        <h2>{t.sambil}</h2>
        <ol className="urutan">{t.langkah.map((x) => <li key={x}>{x}</li>)}</ol>
      </section>
      <section><h2>{t.tips}</h2><Tips /></section>
    </main>
  )
}

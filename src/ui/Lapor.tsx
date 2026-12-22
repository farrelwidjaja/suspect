import { KANAL, TIPS } from '../data/tips.ts'
import { Ikon } from './Ikon.tsx'

export function Tips() {
  return <ul className="tips">{TIPS.map((t) => <li key={t.judul}><strong>{t.judul}</strong>{' '}<p>{t.isi}</p></li>)}</ul>
}

export function Kanal() {
  return (
    <ul className="kanal">
      {KANAL.map((k) => (
        <li key={k.alamat} className={k.darurat ? 'darurat' : ''}>
          <p className="kapan">{k.kapan}</p>
          <a href={k.url} {...(k.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {k.url.startsWith('tel') && <Ikon nama="telepon" besar={28} />}{k.url.startsWith('tel') ? 'Telepon ' + k.alamat : k.alamat}
          </a>
          <p><strong>{k.nama}.</strong> {k.isi}</p>
        </li>
      ))}
    </ul>
  )
}

export function Lapor() {
  return (
    <main className="halaman">
      <h1>Cara lapor penipuan</h1>
      <p className="pembuka">Pilih sesuai keadaanmu. Kalau uang sudah terkirim, mulai dari yang paling atas dan jangan menunggu besok.</p>
      <Kanal />
      <section>
        <h2>Lakukan ini sambil melapor</h2>
        <ol className="urutan">
          <li>Hubungi bank atau dompet digitalmu lewat aplikasi resminya, minta transaksinya ditahan.</li>
          <li>Simpan bukti: tangkapan layar percakapan, nomor, rekening tujuan, dan bukti transfer.</li>
          <li>Ganti kata sandi dan PIN yang sempat kamu berikan.</li>
          <li>Kabari keluarga dan teman supaya mereka tidak ikut tertipu.</li>
        </ol>
      </section>
      <section><h2>Supaya tidak terulang</h2><Tips /></section>
    </main>
  )
}

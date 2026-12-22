import { useBahasa } from '../lib/bahasa.ts'
import { Aliran } from './Aliran.tsx'
import { Dampak } from './Dampak.tsx'
import { Ikon } from './Ikon.tsx'
import { PindaiAi } from './PindaiAi.tsx'

export function Beranda({ dijawab }: { dijawab: number }) {
  const { T, S } = useBahasa()
  const t = T.beranda
  const selesai = dijawab === S.length
  return (
    <main className="beranda">
      <section className="lobi">
        <Aliran langkah={S[0].pilihan.klik.alur!} contoh judul={t.contoh} />
        <div className="lobi-isi">
          <h1>{t.plat}</h1>
          <p className="masalah">{t.masalah}</p>
          <div className="baris-tombol">
            <a className="tombol utama besar" href={selesai ? '#/hasil' : '#/main'}>{selesai ? t.lihatSkor : dijawab ? t.lanjut(dijawab, S.length) : t.mulai}<Ikon nama="lanjut" besar={22} /></a>
            <a className="tombol kaca besar" href="#/periksa">{t.periksa}</a>
          </div>
        </div>
      </section>

      <div className="beranda-inti">
        <p className="inti">{t.inovasi}</p>
        <p>{t.inti}</p>
        <p className="catatan">{t.catatan}{t.kurs && ' ' + t.kurs}</p>
      </div>

      <PindaiAi />

      <section className="alat" aria-labelledby="alat-judul">
        <h2 id="alat-judul">{t.alat.judul}</h2>
        <a className="alat-main" href="#/main">
          <span className="alat-hias" aria-hidden="true"><i>{S[1].pesan[0].replace(/\[\[\d+\|(.*?)\]\]/g, '$1')}</i><i>{S[2].pesan[0].replace(/\[\[\d+\|(.*?)\]\]/g, '$1')}</i><i>{S[5].pesan[0].replace(/\[\[\d+\|(.*?)\]\]/g, '$1').slice(0, 74)}…</i></span>
          <strong>{t.alat.main[0]}</strong><span>{t.alat.main[1]}</span><b>{t.alat.main[2]}<Ikon nama="lanjut" besar={20} /></b>
        </a>
        <a className="alat-tautan" href="#/periksa/tautan">
          <span className="alat-hias alamat-hias" aria-hidden="true">https://bca.co.id.<em>klaim-saldo.contoh</em>/login</span>
          <strong>{t.alat.tautan[0]}</strong><span>{t.alat.tautan[1]}</span><b>{t.alat.tautan[2]}<Ikon nama="lanjut" besar={20} /></b>
        </a>
        <a className="alat-pesan" href="#/periksa">
          <strong>{t.alat.pesan[0]}</strong><span>{t.alat.pesan[1]}</span><b>{t.alat.pesan[2]}<Ikon nama="lanjut" besar={20} /></b>
        </a>
      </section>

      <section className="dampak"><Dampak judul={t.dampakJudul} /></section>
    </main>
  )
}

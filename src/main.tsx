import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './gaya.css'
import { useEffect, useState } from 'react'
import { aturSuara, suaraNyala } from './lib/suara.ts'
import { pergi, useJawaban, useRute } from './lib/simpan.ts'
import { SKENARIO } from './data/skenario.ts'
import { Beranda } from './ui/Beranda.tsx'
import { Main } from './ui/Main.tsx'
import { Hasil } from './ui/Hasil.tsx'
import { Lapor } from './ui/Lapor.tsx'
import { Periksa } from './ui/Periksa.tsx'
import { Ikon } from './ui/Ikon.tsx'

const NAV = [
  { rute: 'main', nama: 'Main', ikon: 'main' },
  { rute: 'periksa', nama: 'Periksa pesan', ikon: 'periksa' },
  { rute: 'lapor', nama: 'Cara lapor', ikon: 'lapor' },
]
const JUDUL: Record<string, string> = { main: 'Kotak masuk', periksa: 'Periksa pesan', lapor: 'Cara lapor', hasil: 'Skor Kebal Tipu' }

function App() {
  const rute = useRute()
  const { jawaban, jawab, ulang } = useJawaban()
  const [bagian, id] = rute.split('/')
  const [suara, setSuara] = useState(suaraNyala)
  useEffect(() => { document.title = (JUDUL[bagian] ? JUDUL[bagian] + ' | ' : '') + 'SUSPECT: latihan mengenali penipuan online' }, [bagian])

  // Di layar lebar kotak masuk langsung menampilkan pesan pertama yang belum dijawab.
  useEffect(() => {
    if (bagian === 'main' && !id && matchMedia('(min-width: 900px)').matches) {
      const s = SKENARIO.find((x) => !jawaban[x.id])
      if (s) history.replaceState(null, '', '#/main/' + s.id), dispatchEvent(new HashChangeEvent('hashchange'))
    }
  }, [bagian, id, jawaban])

  return (
    <>
      <a className="lewati" href="#isi" onClick={(e) => { e.preventDefault(); const m = document.querySelector<HTMLElement>('main'); m?.setAttribute('tabindex', '-1'); m?.focus() }}>Langsung ke isi</a>
      <header className="atas">
        <a href="#/" className="merek" onClick={() => pergi('')}><img src="./favicon.svg" alt="" width="38" height="38" />SUSPECT</a>
        <button type="button" className="suara" aria-pressed={suara} aria-label={suara ? 'Matikan suara' : 'Nyalakan suara'} onClick={() => { aturSuara(!suara); setSuara(!suara) }}><Ikon nama={suara ? 'suara' : 'senyap'} besar={28} /></button>
        <nav aria-label="Menu utama">
          {NAV.map((n) => <a key={n.rute} href={'#/' + n.rute} aria-current={bagian === n.rute || (n.rute === 'main' && bagian === 'hasil') ? 'page' : undefined}><Ikon nama={n.ikon} besar={26} /><span>{n.nama}</span></a>)}
        </nav>
      </header>
      {bagian === 'main' ? <Main id={id} jawaban={jawaban} jawab={jawab} />
        : bagian === 'hasil' ? <Hasil jawaban={jawaban} ulang={ulang} />
        : bagian === 'lapor' ? <Lapor />
        : bagian === 'periksa' ? <Periksa />
        : <Beranda dijawab={Object.keys(jawaban).length} />}
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)

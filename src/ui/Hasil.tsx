import { useEffect, useRef, useState } from 'react'
import { PANGKAT, kecilkan, kerugian, pangkat, type Level } from '../data/skenario.ts'
import { kiraDolar, rupiah, useBahasa } from '../lib/bahasa.ts'
import { WARNA_DIAL, busur, gambarKartu } from '../lib/kartu.ts'
import { gerakTenang, useHitung } from '../lib/gerak.ts'
import { bunyi } from '../lib/suara.ts'
import { pergi, skorDari, type Jawaban } from '../lib/simpan.ts'
import { Ikon } from './Ikon.tsx'
import { Kanal, Tips } from './Lapor.tsx'

export function Hasil({ jawaban, ulang }: { jawaban: Jawaban; ulang: () => void }) {
  const { T, S } = useBahasa()
  const sisa = S.filter((s) => !jawaban[s.id]).length
  if (sisa) return (
    <main className="halaman"><div className="keadaan"><span className="keadaan-ikon"><Ikon nama="perisai" besar={30} /></span><h1>{T.hasil.belumJudul}</h1>
      <p>{T.hasil.belumIsi(sisa)}</p>
      <a className="tombol utama" href="#/main">{T.hasil.belumTombol}</a></div></main>
  )
  return <Selesai jawaban={jawaban} ulang={ulang} />
}

/** Mulai skor ini hasilnya dirayakan dengan piala dan pita. */
const RAYAKAN = 50
const WARNA_PITA = ['#ffc83d', '#ff5a4f', '#2ad1e8', '#ffffff', '#7be0b0', '#ff8a3d']
/** Perayaan singkat, satu kali, tanpa menghalangi isi layar. Untuk skor di bawah 50 tidak dirayakan, karena pemain baru saja banyak tertipu. */
function Pita() {
  if (gerakTenang()) return null
  return <div className="pita" aria-hidden="true">{Array.from({ length: 44 }, (_, i) => (
    <i key={i} style={{ '--x': `${((i * 37) % 100) - 50}vw`, '--y': `${28 + ((i * 53) % 62)}vh`, '--p': `${(i * 97) % 720 - 360}deg`, '--d': `${1300 + ((i * 71) % 1300)}ms`, '--t': `${700 + ((i * 29) % 420)}ms`, background: WARNA_PITA[i % 6], borderRadius: i % 3 ? 2 : 99, width: 7 + (i % 4) * 2 } as React.CSSProperties} />
  ))}</div>
}

function Selesai({ jawaban, ulang }: { jawaban: Jawaban; ulang: () => void }) {
  const { b, T, S } = useBahasa()
  const t = T.hasil
  const [kabar, setKabar] = useState('')
  const plat = useRef<HTMLElement>(null)
  // Sertifikat miring mengikuti jari atau tetikus, seperti kartu sungguhan yang memantulkan cahaya
  const miring = (e: React.PointerEvent) => {
    if (gerakTenang()) return
    const k = plat.current!.getBoundingClientRect(), x = (e.clientX - k.left) / k.width, y = (e.clientY - k.top) / k.height
    const g = plat.current!.style; g.setProperty('--mx', `${(x - 0.5) * 9}deg`); g.setProperty('--my', `${(0.5 - y) * 7}deg`); g.setProperty('--kx', `${x * 100}%`); g.setProperty('--ky', `${y * 100}%`)
  }
  const tegak = () => { const g = plat.current!.style; g.setProperty('--mx', '0deg'); g.setProperty('--my', '0deg') }
  const skor = skorDari(jawaban)
  const tampil = useHitung(skor, 1300)
  useEffect(() => bunyi('hasil'), [])
  const tingkat = pangkat(skor), nama = T.pangkat[tingkat].nama
  const berikut = PANGKAT[PANGKAT.findIndex((p) => p.id === tingkat) + 1]
  const level = S.map((s) => s.pilihan[jawaban[s.id]].level)
  const hitung = (...l: Level[]) => level.filter((x) => l.includes(x)).length
  const jumlah = [['aman', hitung('aman', 'cukup')], ['kurang', hitung('kurang')], ['bahaya', hitung('bahaya')]] as const
  const kena = S.filter((s) => s.pilihan[jawaban[s.id]].level === 'bahaya')
  const rugi = kerugian(kena.map((s) => s.pilihan[jawaban[s.id]].alur!))
  const alamat = location.href.split('#')[0]
  const teks = t.teks(skor, nama)
  const kartu = () => gambarKartu({ skor, nama, level, judul: t.judul, dari: t.dari, tetap: t.tetap, ajakan: t.kartu, situs: location.host, jumlah: jumlah.map(([l, n]) => [l, `${n} ${t.dial[l]}`]) })
  const berkas = b === 'en' ? 'scam-awareness-score.png' : 'skor-kewaspadaan.png'

  const salin = async () => {
    try { await navigator.clipboard.writeText(`${teks} ${alamat}`); setKabar(t.kabar.disalin) }
    catch { setKabar(`${t.kabar.sendiri}${teks} ${alamat}`) }
  }
  const bagikan = async () => {
    setKabar('')
    try {
      const file = new File([await kartu()], berkas, { type: 'image/png' })
      const data = { text: `${teks} ${alamat}`, files: [file] }
      if (navigator.canShare?.(data)) { await navigator.share(data); return }
      if (navigator.share) { await navigator.share({ text: teks, url: alamat }); return }
      await salin()
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setKabar(t.kabar.gagal)
    }
  }
  const simpan = async () => {
    try {
      const url = URL.createObjectURL(await kartu())
      const a = document.createElement('a'); a.href = url; a.download = berkas; a.click()
      setTimeout(() => URL.revokeObjectURL(url), 5000)
      setKabar(t.kabar.disimpan)
    } catch { setKabar(t.kabar.gagalGambar) }
  }

  return (
    <main className="halaman hasil">
      <div className="hasil-atas">
        {skor >= RAYAKAN && <Pita />}
        <section ref={plat} className={'sertifikat s-' + tingkat} onPointerMove={miring} onPointerLeave={tegak}>
          <i className="kilap" aria-hidden="true" />
          {/* Piala hanya untuk skor yang dirayakan, sama seperti pitanya */}
          {skor >= RAYAKAN && <span className="medali" aria-hidden="true"><Ikon nama="piala" besar={30} /></span>}
          <h1>{t.judul}</h1>
          <div className="dial">
            <svg viewBox="0 0 240 240" aria-hidden="true">{level.map((l, i) => <path key={i} d={busur(i, level.length, 120, 106)} stroke={WARNA_DIAL[l]} style={{ animationDelay: `${i * 70}ms` }} />)}</svg>
            <p className="angka" role="img" aria-label={`${skor} ${t.dari}`}>{tampil}<span>{t.dari}</span></p>
          </div>
          <p className="gelar">{nama}</p>
          <p className="gelar-isi">{T.pangkat[tingkat].isi}</p>
          <p className="tetap">{t.tetap}</p>
          <ul className="dial-arti">{jumlah.map(([l, n]) => <li key={l}><i style={{ background: WARNA_DIAL[l] }} />{`${n} ${t.dial[l]}`}</li>)}</ul>
        </section>

        <div className="hasil-kanan">
          <section className="tangga">
            <h2>{t.tingkat}</h2>
            <ol>{PANGKAT.map((p) => <li key={p.id} className={skor >= p.mulai ? 'capai' : ''} aria-current={p.id === tingkat ? 'step' : undefined}><strong>{T.pangkat[p.id].nama}</strong>{' '}<span>{p.mulai}+</span></li>)}</ol>
            <p>{berikut ? t.naik(berikut.mulai - skor, T.pangkat[berikut.id].nama) : t.puncak}</p>
            <p className="catatan">{t.bukanJaminan}</p>
          </section>
          <div className="aksi-skor">
            <button type="button" className="tombol utama besar" onClick={bagikan}><Ikon nama="bagikan" besar={22} />{t.bagikan}</button>
            <button type="button" className="tombol" onClick={simpan}><Ikon nama="unduh" besar={20} />{t.simpan}</button>
            <button type="button" className="tombol" onClick={salin}><Ikon nama="salin" besar={20} />{t.salin}</button>
            <button type="button" className="tombol polos" onClick={() => { ulang(); pergi('main') }}><Ikon nama="ulang" besar={20} />{t.ulang}</button>
          </div>
          <p className="kabar" role="status">{kabar}</p>
        </div>
      </div>

      <section>
        <h2>{t.kena(kena.length)}</h2>
        {kena.length === 0 ? <p>{t.bersih}</p> : <>
          <p>{t.kalau}</p>
          <dl className="rugi-akhir">
            <div><dt>{t.uang}</dt>{' '}<dd>{rugi.rupiah ? t.dariPesan(rupiah(rugi.rupiah, b), rugi.pesanUang) : t.tidakAda}{b === 'en' && rugi.rupiah > 0 && <span>{' '}{kiraDolar(rugi.rupiah)}</span>}</dd></div>{' '}
            <div><dt>{t.data}</dt>{' '}<dd>{rugi.data.length ? rugi.data.map((d, i) => (i ? kecilkan(d) : d)).join(', ') : t.tidakAda}</dd></div>
          </dl>
          <p>{t.baca}</p>
          <ul className="daftar-kena">{kena.map((s) => <li key={s.id}><a href={'#/main/' + s.id}>{s.modus}<Ikon nama="lanjut" besar={20} /></a></li>)}</ul>
        </>}
      </section>
      <section><h2>{t.tips}</h2><Tips /></section>
      <section><h2>{t.kanal}</h2>{T.laporan.luar && <p className="info">{T.laporan.luar}</p>}<Kanal /></section>
    </main>
  )
}

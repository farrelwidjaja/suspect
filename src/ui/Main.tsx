import { useEffect, useRef, useState } from 'react'
import { NAMA_AKSI, POIN, cuplikan, kecilkan, SKENARIO, TAHAN, URUTAN_AKSI, type Aksi, type Skenario } from '../data/skenario.ts'
import { pergi, poinDari, type Jawaban } from '../lib/simpan.ts'
import { bunyi } from '../lib/suara.ts'
import { gerakTenang } from '../lib/gerak.ts'
import { Aliran } from './Aliran.tsx'
import { Ikon } from './Ikon.tsx'
import { Pesan } from './Pesan.tsx'

const STATUS = { aman: 'Aman', cukup: 'Selamat', kurang: 'Hampir kena', bahaya: 'Tertipu' } as const

export function Main({ id, jawaban, jawab }: { id?: string; jawaban: Jawaban; jawab: (id: string, a: Aksi) => void }) {
  const s = SKENARIO.find((x) => x.id === id)
  const banyak = Object.keys(jawaban).length
  return (
    <main className={'main-kotak' + (s ? ' ada-pesan' : '')}>
      <section className="kotak-masuk" aria-label="Kotak masuk">
        <div className="kotak-kepala">
          <h1>Kotak masuk</h1>
          <p>{banyak === 0 ? 'Ketuk satu pesan untuk mulai.' : `${banyak} dari ${SKENARIO.length} pesan dijawab, ${poinDari(jawaban)} poin.`}</p>
          <div className="kemajuan" aria-hidden="true">{SKENARIO.map((x) => <i key={x.id} className={jawaban[x.id] ? 'l-' + x.pilihan[jawaban[x.id]].level : ''} />)}</div>
        </div>
        <ul>
          {SKENARIO.map((x) => {
            const a = jawaban[x.id]
            const lv = a && x.pilihan[a].level
            return (
              <li key={x.id}>
                <a href={'#/main/' + x.id} className={'baris' + (x.id === id ? ' dipilih' : '') + (a ? ' sudah' : '')} aria-current={x.id === id ? 'page' : undefined}>
                  <span className="wajah" aria-hidden="true">{x.inisial}</span>{' '}
                  <span className="baris-isi">
                    <span className="baris-atas"><strong>{x.pengirim}</strong>{' '}<time>{x.jam}</time></span>
                    {' '}<span className="cuplikan">{cuplikan(x)}</span>{' '}
                    {lv && <span className={'status l-' + lv}>{`${lv === 'kurang' && x.asli ? 'Salah sangka' : STATUS[lv]}, ${POIN[lv]} poin`}</span>}
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        {banyak === SKENARIO.length && <a className="tombol utama" href="#/hasil">Lihat skor Kebal Tipu</a>}
      </section>
      {s ? <Baca key={s.id} s={s} aksi={jawaban[s.id]} jawaban={jawaban} jawab={jawab} /> : (
        <section className="baca kosong"><p>Pilih pesan di sebelah kiri. Baca isinya, lalu tentukan tindakanmu seperti di ponsel sendiri.</p></section>
      )}
    </main>
  )
}

/** Jawaban baru bisa dipilih setelah gelembung terakhir selesai muncul (lihat .muncul di gaya.css). */
function useTampilLengkap(jumlah: number) {
  const [lengkap, setLengkap] = useState(gerakTenang)
  useEffect(() => {
    if (lengkap) return
    const id = setTimeout(() => setLengkap(true), 320 + (jumlah - 1) * 160 + 80)
    return () => clearTimeout(id)
  }, [lengkap, jumlah])
  return lengkap
}

function Baca({ s, aksi, jawaban, jawab }: { s: Skenario; aksi?: Aksi; jawaban: Jawaban; jawab: (id: string, a: Aksi) => void }) {
  const hasil = useRef<HTMLHeadingElement>(null)
  const baru = useRef(false)
  const [intip, setIntip] = useState(false)
  const lengkap = useTampilLengkap(s.pesan.length + (s.lampiran ? 1 : 0))
  useEffect(() => {
    if (!aksi || !baru.current) return
    baru.current = false
    hasil.current?.focus({ preventScroll: true })
    const halus = !gerakTenang()
    hasil.current?.closest('.vonis')?.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'start' })
  }, [aksi])

  const p = aksi && s.pilihan[aksi]
  const i = SKENARIO.indexOf(s)
  const lanjut = [...SKENARIO.slice(i + 1), ...SKENARIO.slice(0, i)].find((x) => !jawaban[x.id])
  const contoh = s.contohAksi && s.pilihan[s.contohAksi].alur
  const tertahan = !s.asli && (p?.level === 'aman' || p?.level === 'cukup')

  return (
    <section className="baca" aria-label={'Pesan dari ' + s.pengirim}>
      <header className="baca-kepala">
        <a href="#/main" className="kembali"><Ikon nama="kembali" /><span>Kotak masuk</span></a>
        <span className="wajah" aria-hidden="true">{s.inisial}</span>
        <div><h2>{s.pengirim}</h2>{' '}<p>{(s.kanal === 'SMS' ? 'SMS dari ' : '') + s.nomor}</p></div>
      </header>

      {!p && <>
        <div className="percakapan">{s.latar && <p className="latar">{s.latar}</p>}<Pesan s={s} muncul /></div>
        <div className="pilihan">
          <h3>Apa yang kamu lakukan?</h3>
          {URUTAN_AKSI.map((a) => (
            <button key={a} type="button" disabled={!lengkap} onClick={() => { baru.current = true; bunyi(s.pilihan[a].level === 'bahaya' ? 'bahaya' : s.pilihan[a].level === 'kurang' ? 'ketuk' : 'aman'); jawab(s.id, a) }}>
              <span className="pilihan-ikon"><Ikon nama={a} besar={26} /></span>
              <span><strong>{s.pilihan[a].label ?? NAMA_AKSI[a]}</strong>{' '}{s.pilihan[a].detail}</span>
            </button>
          ))}
        </div>
      </>}

      {p && aksi && <>
        <div className={'vonis l-' + p.level}>
          <p className="vonis-poin">{`${POIN[p.level]} dari 10 poin`}</p>
          <h3 ref={hasil} tabIndex={-1}>{p.judul}</h3>
          <p>{p.isi}</p>
          <p className="vonis-pilihan">{`Pilihanmu: ${s.pilihan[aksi].label ?? NAMA_AKSI[aksi]}`}</p>
        </div>

        {p.alur ? <Aliran langkah={p.alur} />
          : intip && contoh ? <Aliran key="intip" langkah={contoh} />
          : s.damai ? <Aliran key="damai" langkah={s.damai} />
          : tertahan && <Aliran key="tahan" langkah={TAHAN} />}
        {!p.alur && contoh && !intip && <button type="button" className="tombol intip" onClick={() => { bunyi('bahaya'); setIntip(true) }}>
              {`Lihat yang terjadi kalau kamu ${s.contohAksi === 'klik' ? (s.lampiran?.jenis === 'berkas' ? 'membuka berkasnya' : s.lampiran?.jenis === 'qr' ? 'membayarnya' : 'mengeklik tautannya') : 'menurutinya'}`}
            </button>}

        <div className="tanda">
          <h3>{s.asli ? 'Kenapa pesan ini wajar' : 'Tanda bahaya di pesan ini'}</h3>
          <div className="tanda-isi">
            <Pesan s={s} tanda />
            <ol className={s.asli ? 'wajar' : ''}>
              {s.tanda.map((t, n) => <li key={n}><span className="no" aria-hidden="true">{n + 1}</span>{' '}<div><strong>{t.judul}</strong>{' '}<p>{t.isi}</p></div></li>)}
            </ol>
          </div>
          {p.level !== 'aman' && !s.asli && (
            <p className="saran"><strong>Lebih baik:</strong> {`${kecilkan(s.pilihan.verifikasi.detail)}, lalu laporkan.`}</p>
          )}
          <p className="modus">{`${s.asli ? 'Jenis pesan' : 'Modus ini'}: ${kecilkan(s.modus)}.`}</p>
        </div>

        <div className="lanjut">
          {lanjut
            ? <button type="button" className="tombol utama" onClick={() => pergi('main/' + lanjut.id)}>Buka pesan berikutnya</button>
            : <button type="button" className="tombol utama" onClick={() => pergi('hasil')}>Lihat skor Kebal Tipu</button>}
        </div>
      </>}
    </section>
  )
}

import { useEffect, useRef, useState } from 'react'
import { POIN, cuplikan, kecilkan, URUTAN_AKSI, type Aksi, type Skenario } from '../data/skenario.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { lepasGulir, pergi, poinDari, type Jawaban } from '../lib/simpan.ts'
import { bunyi } from '../lib/suara.ts'
import { gerakTenang, useHitung } from '../lib/gerak.ts'
import { Aliran } from './Aliran.tsx'
import { Ikon } from './Ikon.tsx'
import { Pesan } from './Pesan.tsx'
import { Kritis, Tanda } from './Tanda.tsx'
import { Lencana, Wajah } from './Wajah.tsx'

export function Main({ id, jawaban, jawab }: { id?: string; jawaban: Jawaban; jawab: (id: string, a: Aksi) => void }) {
  const { T, S } = useBahasa()
  const t = T.kotak
  const s = S.find((x) => x.id === id)
  const banyak = Object.keys(jawaban).length
  return (
    <main className={'main-kotak' + (s ? ' ada-pesan' : '')}>
      <section className="kotak-masuk" aria-label={t.judul}>
        <div className="kotak-kepala">
          <h1>{t.judul}</h1>
          <p><span>{t.belum(S.length - banyak)}</span>{' '}{banyak > 0 && <strong>{t.poin(poinDari(jawaban))}</strong>}</p>
          <div className="kemajuan" role="img" aria-label={t.kemajuan(banyak, S.length)}>{S.map((x) => <i key={x.id} className={jawaban[x.id] ? 'l-' + x.pilihan[jawaban[x.id]].level : ''} />)}</div>
        </div>
        <ul>
          {S.map((x) => {
            const a = jawaban[x.id]
            const lv = a && x.pilihan[a].level
            return (
              <li key={x.id}>
                <a href={'#/main/' + x.id} className={'baris' + (x.id === id ? ' dipilih' : '') + (a ? ' sudah' : '')} aria-current={x.id === id ? 'page' : undefined}>
                  <Wajah s={x} level={lv} />{' '}
                  <span className="baris-isi">
                    <span className="baris-atas"><strong>{x.pengirim}</strong>{' '}<time>{x.jam}</time></span>{' '}
                    <span className="baris-bawah"><span className="cuplikan">{cuplikan(x)}</span>{' '}
                      {lv ? <span className={'status l-' + lv}>{lv === 'kurang' && x.asli ? T.salahSangka : T.status[lv]}</span> : <span className="titik"><span className="sembunyi">{t.belumDibaca}</span></span>}
                    </span>
                  </span>
                </a>
              </li>
            )
          })}
        </ul>
        {banyak === S.length && <a className="tombol utama" href="#/hasil">{t.skor}</a>}
      </section>
      {s ? <Baca key={s.id} s={s} aksi={jawaban[s.id]} jawaban={jawaban} jawab={jawab} /> : (
        <section className="baca kosong"><div className="keadaan"><span className="keadaan-ikon"><Ikon nama="main" besar={30} /></span><h2>{t.kosongJudul}</h2><p>{t.kosongIsi}</p></div></section>
      )}
    </main>
  )
}

/** Gelembung datang satu per satu seperti di chat. Jawaban baru bisa dipilih setelah semuanya terbaca. Tombol Lewati, atau mengetuk percakapannya, langsung menampilkan semuanya. */
function useDatang(jumlah: number, sms: boolean) {
  const [n, setN] = useState(() => (gerakTenang() ? jumlah : 0))
  useEffect(() => {
    if (n >= jumlah) return
    const id = setTimeout(() => setN(n + 1), n === 0 ? 420 : sms ? 380 : 720)
    return () => clearTimeout(id)
  }, [n, jumlah, sms])
  return [n, () => setN(jumlah)] as const
}

function Vonis({ s, aksi, judul }: { s: Skenario; aksi: Aksi; judul: React.RefObject<HTMLHeadingElement | null> }) {
  const { T } = useBahasa()
  const p = s.pilihan[aksi]
  const poin = useHitung(POIN[p.level], 700)
  return (
    <div className={'vonis l-' + p.level}>
      <span className="vonis-lencana" aria-hidden="true"><Lencana level={p.level} besar={30} /></span>
      <div className="vonis-isi">
        <p className="vonis-poin"><strong>{lv(T, s, p.level)}</strong>{' '}<span className="vonis-nilai" aria-label={T.pesan.dariSepuluh(POIN[p.level])}>{T.pesan.dariSepuluh(poin)}</span></p>
        <h3 ref={judul} tabIndex={-1}>{p.judul}</h3>
        <p>{p.isi}</p>
        <p className="vonis-pilihan">{T.pesan.pilihanmu + (p.label ?? T.aksi[aksi])}</p>
      </div>
    </div>
  )
}
const lv = (T: ReturnType<typeof useBahasa>['T'], s: Skenario, l: keyof typeof POIN) => (l === 'kurang' && s.asli ? T.salahSangka : T.status[l])

function Baca({ s, aksi, jawaban, jawab }: { s: Skenario; aksi?: Aksi; jawaban: Jawaban; jawab: (id: string, a: Aksi) => void }) {
  const { T, S, tahan } = useBahasa()
  const t = T.pesan
  const hasil = useRef<HTMLHeadingElement>(null)
  const tanya = useRef<HTMLHeadingElement>(null)
  const baru = useRef(false)
  const [intip, setIntip] = useState(false)
  const [ditekan, setDitekan] = useState<Aksi>()
  const jumlah = s.pesan.length + (s.lampiran ? 1 : 0)
  const [datang, lewati] = useDatang(jumlah, s.kanal === 'SMS')
  const lengkap = datang >= jumlah
  useEffect(() => {
    if (!aksi || !baru.current) return
    baru.current = false
    hasil.current?.focus({ preventScroll: true })
    const halus = !gerakTenang()
    lepasGulir()
    hasil.current?.closest('.vonis')?.scrollIntoView({ behavior: halus ? 'smooth' : 'auto', block: 'start' })
  }, [aksi])

  // Pilihan yang ditekan ditonjolkan sesaat sebelum hasilnya dibuka
  const pilih = (a: Aksi) => {
    if (ditekan) return
    const lv = s.pilihan[a].level
    bunyi(lv === 'bahaya' ? 'bahaya' : lv === 'kurang' ? 'ketuk' : 'aman')
    baru.current = true
    if (gerakTenang()) { jawab(s.id, a); return }
    setDitekan(a)
    setTimeout(() => jawab(s.id, a), 320)
  }

  const p = aksi && s.pilihan[aksi]
  const i = S.indexOf(s)
  const lanjut = [...S.slice(i + 1), ...S.slice(0, i)].find((x) => !jawaban[x.id])
  const contoh = s.contohAksi && s.pilihan[s.contohAksi].alur
  const tertahan = !s.asli && (p?.level === 'aman' || p?.level === 'cukup')
  const intipApa = s.contohAksi === 'balas' ? 'balas' : s.lampiran?.jenis === 'berkas' ? 'berkas' : s.lampiran?.jenis === 'qr' ? 'qr' : 'tautan'

  return (
    <section className="baca" aria-label={t.dari + s.pengirim}>
      <header className="baca-kepala">
        <a href="#/main" className="kembali" aria-label={t.kembali}><Ikon nama="kembali" /></a>
        <Wajah s={s} pindah />
        <div><h2>{s.pengirim}</h2>{' '}<p>{(s.kanal === 'SMS' ? t.smsDari : '') + s.nomor}</p></div>
      </header>

      {!p && <>
        <div className={'percakapan k-' + s.kanal.toLowerCase()} onClick={lewati}>
          <p className="tanggal"><span>{`${t.hariIni}, ${s.jam}`}</span></p>
          {s.latar && <p className="latar">{s.latar}</p>}
          <Pesan s={s} tampil={datang} />
        </div>
        <div className={'pilihan' + (ditekan ? ' sudah-tekan' : '')}>
          <div className="pilihan-kepala">
            <h3 ref={tanya} tabIndex={-1}>{t.tanya}</h3>
            {!lengkap && <button type="button" className="lewati-jeda" aria-label={t.lewatiPenuh} onClick={() => { lewati(); tanya.current?.focus({ preventScroll: true }) }}>{t.lewati}<Ikon nama="lanjut" besar={18} /></button>}
          </div>
          {URUTAN_AKSI.map((a) => (
            <button key={a} type="button" className={ditekan === a ? 'ditekan' : ''} disabled={!lengkap || (!!ditekan && ditekan !== a)} onClick={() => pilih(a)}>
              <span className="pilihan-ikon"><Ikon nama={a} /></span>
              <span><strong>{s.pilihan[a].label ?? T.aksi[a]}</strong>{' '}{s.pilihan[a].detail}</span>
            </button>
          ))}
        </div>
      </>}

      {p && aksi && <>
        <Vonis s={s} aksi={aksi} judul={hasil} />

        {p.alur ? <Aliran langkah={p.alur} />
          : intip && contoh ? <Aliran key="intip" langkah={contoh} />
          : s.damai ? <Aliran key="damai" langkah={s.damai} />
          : tertahan && <Aliran key="tahan" langkah={tahan} />}
        {!p.alur && contoh && !intip && <button type="button" className="tombol intip" onClick={() => { bunyi('bahaya'); setIntip(true) }}>{t.intip[intipApa]}</button>}

        <div className="tanda">
          <h3>{s.asli ? t.wajar : t.tanda}</h3>
          <Tanda s={s} />
          {p.level !== 'aman' && !s.asli && (
            <p className="saran"><strong>{t.lebihBaik}</strong> {t.laluLapor(kecilkan(s.pilihan.verifikasi.detail))}</p>
          )}
          <p className="modus">{`${s.asli ? t.jenis : t.modus}${kecilkan(s.modus)}.`}</p>
        </div>
        <Kritis s={s} />

        <div className="lanjut">
          <button type="button" className="tombol utama besar" onClick={() => pergi(lanjut ? 'main/' + lanjut.id : 'hasil')}>{lanjut ? t.berikut : t.skor}<Ikon nama="lanjut" besar={22} /></button>
        </div>
      </>}
    </section>
  )
}

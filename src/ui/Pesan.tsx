import type { ReactNode } from 'react'
import type { Skenario } from '../data/skenario.ts'
import { useBahasa } from '../lib/bahasa.ts'
import { Ikon } from './Ikon.tsx'

const RE_ALAMAT = /([a-z0-9-]+\.contoh(?:\/[a-z]+)?)/g

function alamat(teks: string, kunci: string): ReactNode[] {
  return teks.split(RE_ALAMAT).map((t, i) => (i % 2 ? <span key={kunci + i} className="alamat">{t}</span> : t))
}

/** Kata terakhir direkatkan ke nomornya supaya nomor tidak turun baris sendirian. */
export function Sorot({ teks, nomor }: { teks: string; nomor: string | number }) {
  const i = teks.lastIndexOf(' ') + 1
  const akhir = teks.length - i > 24 ? teks.length : i
  return <mark>{teks.slice(0, akhir)}<span className="rekat">{teks.slice(akhir)}{'\u00a0'}<sup>{nomor}</sup></span></mark>
}

function isi(teks: string, tanda: boolean): ReactNode[] {
  return teks.split(/(\[\[\d+\|.*?\]\])/g).map((t, i) => {
    const m = t.match(/^\[\[(\d+)\|(.*)\]\]$/)
    if (!m) return <span key={i}>{alamat(t, 'a' + i)}</span>
    if (!tanda) return <span key={i}>{alamat(m[2], 'b' + i)}</span>
    return <Sorot key={i} teks={m[2]} nomor={m[1]} />
  })
}

function KodeQr() {
  const { T } = useBahasa()
  // Pola hiasan, bukan kode QR yang bisa dipindai.
  const n = 13
  const isiKotak: ReactNode[] = []
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const sudut = (x < 4 && y < 4) || (x > 8 && y < 4) || (x < 4 && y > 8)
    if (!sudut && (x * 7 + y * 11 + x * y) % 5 < 2) isiKotak.push(<rect key={x + '-' + y} x={x} y={y} width="1" height="1" />)
  }
  return (
    <svg viewBox="-1 -1 15 15" className="qr" role="img" aria-label={T.pesan.gambarQr}>
      <rect x="-1" y="-1" width="15" height="15" fill="#fff" />
      {isiKotak}
      {[[0, 0], [10, 0], [0, 10]].map(([x, y]) => (
        <g key={x + '' + y}><rect x={x} y={y} width="3" height="3" /><rect x={x + 0.6} y={y + 0.6} width="1.800" height="1.800" fill="#fff" /><rect x={x + 1} y={y + 1} width="1" height="1" /></g>
      ))}
      <rect x="2.600" y="5" width="7.800" height="3" fill="#a81a16" /><text x="6.500" y="7.100" textAnchor="middle" fontSize="1.700" fontWeight="700" fill="#fff">{T.pesan.contohQr}</text>
    </svg>
  )
}

export function Pesan({ s, tanda = false, muncul = false }: { s: Skenario; tanda?: boolean; muncul?: boolean }) {
  const l = s.lampiran
  return (
    <div className={'gelembung-daftar' + (muncul ? ' muncul' : '') + (s.asli ? ' wajar' : '')}>
      {s.pesan.map((p, i) => <p key={i} className="gelembung">{isi(p, tanda)}{' '}</p>)}
      {l && (
        <div className={'gelembung lampiran' + (tanda && l.tanda ? ' kena' : '')}>
          {l.jenis === 'qr' ? <KodeQr /> : <span className="lampiran-ikon"><Ikon nama={l.jenis} besar={30} /></span>}
          <span><strong>{l.nama}</strong>{' '}<br />{l.ket}</span>{' '}
          {tanda && l.tanda && <sup>{l.tanda}</sup>}
        </div>
      )}
    </div>
  )
}

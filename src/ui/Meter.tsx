import { useHitung } from '../lib/gerak.ts'
import type { Tingkat } from '../lib/deteksi.ts'

const BUSUR = 2 * Math.PI * 52 * 0.75
/** Pengukur risiko berbentuk busur. Angka dan keterangannya selalu tertulis, jadi tidak bergantung pada warna. */
export function Meter({ skor, tingkat, dari, satuan = '' }: { skor: number; tingkat: Tingkat | 'ai'; dari: string; satuan?: string }) {
  const n = useHitung(skor, 800)
  return (
    <div className={'meter m-' + tingkat} role="img" aria-label={`${skor}${satuan} ${dari}`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="60" cy="60" r="52" strokeDasharray={`${BUSUR} 999`} />
        <circle className="isi" cx="60" cy="60" r="52" strokeDasharray={`${Math.max(0.5, (BUSUR * n) / 100)} 999`} />
      </svg>
      <p className="nilai-angka"><strong>{n}{satuan}</strong><span>{dari}</span></p>
    </div>
  )
}

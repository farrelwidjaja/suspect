import type { Level, Skenario } from '../data/skenario.ts'
import { Ikon } from './Ikon.tsx'

/** Rona dan lambang pengirim. Bank palsu sengaja memakai lambang yang sama dengan bank asli: gambar profil bukan bukti. */
const RUPA: Record<string, [rona: string, ikon?: string]> = {
  undangan: ['abu', 'orang'], kurir: ['pasir', 'paket'], bank: ['biru', 'bank'], undian: ['mawar', 'hadiah'], pinjol: ['toska', 'koin'], resi: ['bata'],
  loker: ['ungu', 'tas'], investasi: ['zaitun', 'grup'], jualbeli: ['langit', 'orang'], qris: ['jingga', 'toko'], otp: ['biru', 'bank'], diretas: ['rubi'],
}
const LENCANA: Record<Level, string> = { aman: 'centang', cukup: 'centang', kurang: 'seru', bahaya: 'silang' }

export function Wajah({ s, level, pindah }: { s: Skenario; level?: Level; pindah?: boolean }) {
  const [rona, ikon] = RUPA[s.id] ?? ['abu']
  return (
    <span className={'wajah r-' + rona} aria-hidden="true" style={pindah ? { viewTransitionName: 'wajah' } : undefined}>
      {ikon ? <Ikon nama={ikon} besar={24} /> : s.inisial}
      {level && <span className={'lencana l-' + level}><Ikon nama={LENCANA[level]} besar={14} /></span>}
    </span>
  )
}
export const Lencana = ({ level, besar = 26 }: { level: Level; besar?: number }) => <Ikon nama={LENCANA[level]} besar={besar} />

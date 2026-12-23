/** Mencetak tabel hasil set uji apa adanya. Jalankan: node tests/ukur-tautan.ts */
import { ANEH, ANEH_BARU, DI_LUAR_BARU, DI_LUAR_DAFTAR, PEMENDEK_BARU, RESMI, RESMI_BARU, TIRUAN, TIRUAN_BARU, type Uji } from './set-tautan.ts'
import { periksaTautan } from '../src/lib/tautan.ts'

const lihat = (t: string) => { const h = periksaTautan(t); return h.jenis === 'tautan' ? h : { skor: -1, vonis: h.jenis, tanda: [], domain: '' } }
export const ukur = (set: Uji[]) => set.map(([t, pola]) => { const h = lihat(t); return { tautan: t, pola, skor: h.skor, vonis: h.vonis as string, tanda: h.tanda.map((x) => x.id).join(' ') } })
export const jumlah = (x: ReturnType<typeof ukur>) => ({ dari: x.length, resmi: x.filter((r) => r.vonis === 'resmi').length, hati: x.filter((r) => r.vonis === 'hati').length, bahaya: x.filter((r) => r.vonis === 'bahaya').length })
export const SET = [
  ['Tiruan, set baru, harapan bahaya', TIRUAN_BARU], ['Situs asli di luar daftar, set baru, harapan hati', DI_LUAR_BARU], ['Pemendek, set baru, harapan hati', PEMENDEK_BARU], ['Resmi, set baru, harapan resmi', RESMI_BARU],
  ['Tiruan, set fase 5, harapan bahaya', TIRUAN], ['Situs asli di luar daftar, set fase 5, harapan hati', DI_LUAR_DAFTAR], ['Resmi, set fase 5, harapan resmi', RESMI],
] as const

if (process.argv[1]?.endsWith('ukur-tautan.ts')) {
  for (const [nama, set] of SET) {
    const x = ukur(set)
    console.log(`\n${nama}: ${JSON.stringify(jumlah(x))}`)
    if (!process.argv.includes('--ringkas')) for (const r of x) console.log(`${String(r.skor).padStart(3)} ${r.vonis.padEnd(7)} ${r.pola.padEnd(20)} ${JSON.stringify(r.tautan).slice(1, 72).padEnd(72)} ${r.tanda}`)
    else for (const r of x) if (r.vonis !== nama.split('harapan ')[1]) console.log(`${String(r.skor).padStart(3)} ${r.vonis.padEnd(7)} ${r.tautan} ${r.tanda}`)
  }
  console.log('\nMASUKAN ANEH')
  for (const t of [...ANEH, ...ANEH_BARU]) { const h = lihat(t); console.log(String(h.skor).padStart(3), String(h.vonis).padEnd(7), JSON.stringify(t).slice(0, 60)) }
}

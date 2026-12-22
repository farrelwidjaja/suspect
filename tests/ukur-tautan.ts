/** Mencetak tabel hasil set uji apa adanya. Jalankan: node tests/ukur-tautan.ts */
import { ANEH, DI_LUAR_DAFTAR, RESMI, TIRUAN, type Uji } from './set-tautan.ts'
import { periksaTautan } from '../src/lib/tautan.ts'

const lihat = (t: string) => { const h = periksaTautan(t); return h.jenis === 'tautan' ? h : { skor: -1, tingkat: h.jenis, tanda: [] } }
export const ukur = (set: Uji[]) => set.map(([t, pola]) => { const h = lihat(t); return { tautan: t, pola, skor: h.skor, tingkat: h.tingkat as string, tanda: h.tanda.map((x) => x.id).join(' ') } })
export const jumlah = (x: ReturnType<typeof ukur>) => ({ dari: x.length, rendah: x.filter((r) => r.tingkat === 'rendah').length, sedang: x.filter((r) => r.tingkat === 'sedang').length, tinggi: x.filter((r) => r.tingkat === 'tinggi').length })

if (process.argv[1]?.endsWith('ukur-tautan.ts')) {
  for (const [nama, set] of [['RESMI, harapan rendah', RESMI], ['DI LUAR DAFTAR, harapan bukan tinggi', DI_LUAR_DAFTAR], ['TIRUAN, harapan tinggi', TIRUAN]] as const) {
    const x = ukur(set)
    console.log(`\n${nama}: ${JSON.stringify(jumlah(x))}`)
    for (const r of x) console.log(`${String(r.skor).padStart(3)} ${r.tingkat.padEnd(7)} ${r.pola.padEnd(18)} ${JSON.stringify(r.tautan).slice(1, 70).padEnd(70)} ${r.tanda}`)
  }
  console.log('\nMASUKAN ANEH')
  for (const t of ANEH) { const h = lihat(t); console.log(String(h.skor).padStart(3), String(h.tingkat).padEnd(7), JSON.stringify(t).slice(0, 50)) }
}

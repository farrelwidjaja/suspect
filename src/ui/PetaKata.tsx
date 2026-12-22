import { kataUmum, ratakan, type BahasaModel } from '../lib/model.ts'

/** Kata sambung diredupkan supaya mata langsung ke kata yang berarti, sama seperti di daftar kata. */
const lemah = (n: number) => Math.abs(n) < 0.2

/** Pesan asli dengan warna dari andil tiap kata pada pendapat AI. Merah menaikkan risiko, hijau menurunkan. */
export function PetaKata({ teks, peta, bahasa, jeda = 22 }: { teks: string; peta: Map<string, number>; bahasa: BahasaModel; jeda?: number }) {
  let ke = 0
  const umum = kataUmum(bahasa)
  return (
    <p className="peta" lang={bahasa}>
      {teks.split(/(\s+)/).map((t, i) => {
        if (!t.trim()) return t
        const n = ratakan(t, bahasa).reduce((a, k) => a + (umum.has(k) ? 0 : peta.get(k) ?? 0), 0)
        const kuat = Math.min(1, Math.abs(n) / 0.95)
        return <span key={i} className={'kata' + (lemah(n) ? '' : n > 0 ? ' naik' : ' turun')} style={{ '--k': kuat.toFixed(2), '--i': `${Math.min(1400, ke++ * jeda)}ms` } as React.CSSProperties}>{t}</span>
      })}
    </p>
  )
}

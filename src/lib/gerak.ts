import { useEffect, useRef, useState } from 'react'

export const gerakTenang = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Angka yang berjalan naik menuju nilai barunya. */
export function useHitung(tujuan: number, lama = 900) {
  const [n, setN] = useState(() => (gerakTenang() ? tujuan : 0))
  const kini = useRef(n)
  useEffect(() => {
    if (gerakTenang()) { kini.current = tujuan; setN(tujuan); return }
    const dari = kini.current, awal = performance.now()
    let id = requestAnimationFrame(function langkah(t) {
      const p = Math.min(1, Math.max(0, (t - awal) / lama))
      kini.current = Math.round(dari + (tujuan - dari) * (1 - (1 - p) ** 3))
      setN(kini.current)
      if (p < 1) id = requestAnimationFrame(langkah)
    })
    return () => cancelAnimationFrame(id)
  }, [tujuan, lama])
  return n
}

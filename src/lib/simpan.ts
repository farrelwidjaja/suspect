import { useCallback, useEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { POIN, SKENARIO, type Aksi } from '../data/skenario.ts'
import { gerakTenang } from './gerak.ts'

export type Jawaban = Record<string, Aksi>
const KUNCI = 'suspect:jawaban'
const AKSI = new Set(['klik', 'balas', 'abaikan', 'verifikasi', 'lapor'])

function baca(): Jawaban {
  try {
    const x: unknown = JSON.parse(localStorage.getItem(KUNCI) ?? '{}')
    if (!x || typeof x !== 'object') return {}
    const kenal = new Set(SKENARIO.map((s) => s.id))
    return Object.fromEntries(Object.entries(x).filter(([k, v]) => kenal.has(k) && AKSI.has(v as string)))
  } catch { return {} }
}

/** Hanya pilihan permainan yang disimpan. Pesan yang ditempel tidak pernah disimpan. */
export function useJawaban() {
  const [jawaban, setJawaban] = useState<Jawaban>(baca)
  useEffect(() => { try { localStorage.setItem(KUNCI, JSON.stringify(jawaban)) } catch { /* mode privat */ } }, [jawaban])
  const jawab = useCallback((id: string, a: Aksi) => setJawaban((j) => (j[id] ? j : { ...j, [id]: a })), [])
  const ulang = useCallback(() => setJawaban({}), [])
  return { jawaban, jawab, ulang }
}

export const poinDari = (j: Jawaban) => SKENARIO.reduce((n, s) => n + (j[s.id] ? POIN[s.pilihan[j[s.id]].level] : 0), 0)

/** Skor akhir 0 sampai 100, berapa pun jumlah skenarionya. */
export const skorDari = (j: Jawaban) => Math.round((poinDari(j) / (SKENARIO.length * POIN.aman)) * 100)

/** Perpindahan layar yang halus kalau peramban mendukungnya, dan langsung kalau tidak. */
export function halusi(ubah: () => void) {
  if (!document.startViewTransition || gerakTenang() || document.hidden) { ubah(); return }
  const t = document.startViewTransition(() => flushSync(ubah))
  // Perpindahan yang disusul perpindahan lain dibatalkan oleh peramban. Itu wajar, bukan galat.
  t.ready.catch(() => {}); t.finished.catch(() => {}); t.updateCallbackDone.catch(() => {})
}

// Posisi gulir diatur di sini, bukan dipulihkan peramban, supaya muat ulang juga membuka layar dari atas.
history.scrollRestoration = 'manual'
let tahanSampai = 0
/** Layar baru mulai dari atas. Ditahan sebentar karena sisa guliran dari layar sebelumnya bisa menggesernya lagi. */
function keAtas() {
  const berjalan = tahanSampai > performance.now()
  tahanSampai = performance.now() + 300
  const naik = () => { if (window.scrollY) window.scrollTo({ top: 0, behavior: 'instant' }) }
  const jaga = () => { if (performance.now() > tahanSampai) return; naik(); requestAnimationFrame(jaga) }
  naik()
  if (!berjalan) requestAnimationFrame(jaga)
}
/** Dipanggil saat layar memang perlu bergulir, misalnya ke hasil jawaban. */
export const lepasGulir = () => { tahanSampai = 0 }

export function useRute() {
  const ambil = () => location.hash.replace(/^#\/?/, '')
  const [rute, setRute] = useState(ambil)
  useEffect(() => {
    const f = () => halusi(() => { setRute(ambil()); keAtas() })
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return rute
}
export const pergi = (r: string) => { location.hash = '#/' + r }

/** Bunyi disintesis langsung di peramban, tanpa berkas audio. */
const KUNCI = 'suspect:suara'
export type Bunyi = 'ketuk' | 'aman' | 'bahaya' | 'data' | 'uang' | 'kendali' | 'sebar' | 'tahan' | 'tenang' | 'hasil'

let ctx: AudioContext | undefined
let keluaran: GainNode | undefined
// Mulai senyap. Suara hanya menyala kalau pemain sendiri yang menyalakannya.
let nyala = (() => { try { return localStorage.getItem(KUNCI) === 'nyala' } catch { return false } })()

export const suaraNyala = () => nyala
export function aturSuara(v: boolean) {
  nyala = v
  try { localStorage.setItem(KUNCI, v ? 'nyala' : 'mati') } catch { /* mode privat */ }
  if (v) bunyi('ketuk')
}

function siapkan() {
  if (!ctx) {
    ctx = new AudioContext()
    const rem = ctx.createDynamicsCompressor()
    keluaran = ctx.createGain()
    keluaran.gain.value = 0.32
    keluaran.connect(rem).connect(ctx.destination)
  }
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function nada(mulai: number, dari: number, ke: number, lama: number, kuat: number, bentuk: OscillatorType = 'sine') {
  const c = ctx!, t = c.currentTime + mulai
  const o = c.createOscillator(), g = c.createGain()
  o.type = bentuk
  o.frequency.setValueAtTime(dari, t)
  o.frequency.exponentialRampToValueAtTime(ke, t + lama)
  g.gain.setValueAtTime(0.0001, t)
  g.gain.exponentialRampToValueAtTime(kuat, t + Math.min(0.02, lama / 4))
  g.gain.exponentialRampToValueAtTime(0.0001, t + lama)
  o.connect(g).connect(keluaran!)
  o.start(t); o.stop(t + lama + 0.02)
}

const RESEP: Record<Bunyi, () => void> = {
  ketuk: () => nada(0, 520, 380, 0.07, 0.35, 'triangle'),
  aman: () => { nada(0, 523, 523, 0.16, 0.4, 'triangle'); nada(0.11, 659, 659, 0.16, 0.4, 'triangle'); nada(0.22, 784, 784, 0.34, 0.45, 'triangle') },
  bahaya: () => { nada(0, 196, 130, 0.42, 0.7, 'triangle'); nada(0.02, 98, 62, 0.55, 0.8); nada(0.3, 165, 110, 0.4, 0.45, 'triangle') },
  data: () => { for (let k = 0; k < 6; k++) nada(k * 0.13, 980 + (k % 3) * 190, 900 + (k % 3) * 190, 0.06, 0.16, 'square') },
  uang: () => { for (let k = 0; k < 5; k++) { nada(k * 0.17, 1568 - k * 130, 1500 - k * 130, 0.13, 0.26, 'triangle'); nada(k * 0.17 + 0.03, 2350 - k * 190, 2300 - k * 190, 0.1, 0.12) } },
  kendali: () => { nada(0, 720, 180, 0.5, 0.35, 'sawtooth'); nada(0.42, 240, 240, 0.14, 0.3, 'square'); nada(0.62, 240, 240, 0.14, 0.3, 'square') },
  sebar: () => { for (let k = 0; k < 7; k++) nada(k * 0.11 + (k % 2) * 0.03, 620 + k * 45, 690 + k * 45, 0.08, 0.2, 'triangle') },
  tahan: () => { for (let k = 0; k < 3; k++) { nada(1.1 + k * 0.32, 340, 190, 0.18, 0.45, 'triangle'); nada(1.1 + k * 0.32, 1300, 1700, 0.12, 0.1) } },
  tenang: () => { nada(0.9, 587, 587, 0.22, 0.28, 'triangle'); nada(1.08, 784, 784, 0.4, 0.28, 'triangle') },
  hasil: () => [523, 659, 784, 1047].forEach((f, k) => nada(k * 0.13, f, f, k === 3 ? 0.6 : 0.2, 0.4, 'triangle')),
}

export function bunyi(b: Bunyi) {
  if (!nyala) return
  try { siapkan(); RESEP[b]() } catch { /* peramban tanpa Web Audio */ }
}

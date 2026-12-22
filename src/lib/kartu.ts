import type { Level } from '../data/skenario.ts'

/** Warna busur di papan hijau. Aman, hampir kena, dan tertipu juga selalu disebut dengan angka di bawahnya. */
export const WARNA_DIAL: Record<Level, string> = { aman: '#a6f0cb', cukup: '#a6f0cb', kurang: '#ffc629', bahaya: '#ff8b7b' }

const titik = (pusat: number, r: number, sudut: number) => [pusat + r * Math.sin(sudut), pusat - r * Math.cos(sudut)]
/** Satu busur per pesan, berurutan searah jarum jam. */
export function busur(i: number, n: number, pusat: number, r: number) {
  const celah = 0.055, a = (i / n) * 2 * Math.PI + celah, b = ((i + 1) / n) * 2 * Math.PI - celah
  const [x1, y1] = titik(pusat, r, a), [x2, y2] = titik(pusat, r, b)
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`
}

export interface IsiKartu { skor: number; nama: string; level: Level[]; judul: string; dari: string; tetap: string; ajakan: string[]; situs: string; jumlah: [Level, string][] }

/** Kartu skor 1080 x 1350 yang digambar di perangkat. */
export async function gambarKartu(k: IsiKartu): Promise<Blob> {
  const F = '"Overpass Variable", sans-serif'
  await document.fonts.load(`800 100px ${F}`)
  const el = document.createElement('canvas')
  el.width = 1080; el.height = 1350
  const c = el.getContext('2d')!
  const kotak = (x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
  const tulis = (t: string, y: number, ukuran: number, tebal: number, warna = '#fff', maks = 820) => {
    c.fillStyle = warna; c.font = `${tebal} ${ukuran}px ${F}`
    const l = c.measureText(t).width
    if (l > maks) c.font = `${tebal} ${Math.floor((ukuran * maks) / l)}px ${F}`
    c.fillText(t, 540, y)
  }
  c.textAlign = 'center'; c.lineCap = 'round'
  c.fillStyle = '#e6eeea'; c.fillRect(0, 0, 1080, 1350)
  const enamel = c.createLinearGradient(0, 50, 0, 1300); enamel.addColorStop(0, '#0e6a48'); enamel.addColorStop(1, '#094d34')
  c.fillStyle = enamel; kotak(50, 50, 980, 1250, 48); c.fill()
  c.strokeStyle = '#fff'; c.lineWidth = 6; kotak(80, 80, 920, 1190, 28); c.stroke()
  for (const [x, y] of [[122, 122], [958, 122], [122, 1228], [958, 1228]]) {
    c.fillStyle = '#ffc629'; c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill()
    c.strokeStyle = '#8a6100'; c.lineWidth = 3; c.beginPath(); c.moveTo(x - 7, y - 5); c.lineTo(x + 7, y + 5); c.stroke()
  }
  tulis('SUSPECT', 178, 40, 800)
  tulis(k.judul, 250, 58, 700)
  c.save(); c.translate(540 - 245, 545 - 245); c.scale(490 / 240, 490 / 240); c.lineWidth = 13; c.lineCap = 'butt'
  k.level.forEach((l, i) => { c.strokeStyle = WARNA_DIAL[l]; c.stroke(new Path2D(busur(i, k.level.length, 120, 106))) })
  c.restore()
  tulis(String(k.skor), 600, 210, 800)
  tulis(k.dari, 664, 40, 600)
  c.font = `800 82px ${F}`
  const lebar = Math.min(800, c.measureText(k.nama).width + 110)
  c.fillStyle = '#ffc629'; kotak(540 - lebar / 2, 836, lebar, 126, 18); c.fill()
  tulis(k.nama, 927, 82, 800, '#10261d', 760)
  // Rincian hasil: kotak warna dan tulisannya, dirata tengah sebagai satu baris
  c.font = `600 34px ${F}`
  const lbr = k.jumlah.map(([, t]) => c.measureText(t).width + 40), jarak = 44
  let x = 540 - (lbr.reduce((a, b) => a + b, 0) + jarak * (lbr.length - 1)) / 2
  c.textAlign = 'left'
  k.jumlah.forEach(([l, t], i) => { c.fillStyle = WARNA_DIAL[l]; kotak(x, 1006, 24, 24, 6); c.fill(); c.fillStyle = '#fff'; c.fillText(t, x + 38, 1030); x += lbr[i] + jarak })
  c.textAlign = 'center'
  tulis(k.tetap, 1096, 34, 700, '#fff', 830)
  tulis(k.ajakan.join(' '), 1158, 34, 500, '#d9efe4', 800)
  tulis(k.situs, 1218, 34, 700, '#ffc629', 700)
  return new Promise((ya, tidak) => el.toBlob((b) => (b ? ya(b) : tidak(new Error('kartu gagal dibuat'))), 'image/png'))
}

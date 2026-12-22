import { SKENARIO, pangkat } from '../data/skenario.ts'

/** Kartu skor 1080 x 1350 yang digambar di perangkat. */
export async function gambarKartu(skor: number): Promise<Blob> {
  const F = '"Overpass Variable", sans-serif'
  await document.fonts.load(`800 100px ${F}`)
  const el = document.createElement('canvas')
  el.width = 1080; el.height = 1350
  const c = el.getContext('2d')!
  const kotak = (x: number, y: number, w: number, h: number, r: number) => { c.beginPath(); c.roundRect(x, y, w, h, r) }
  c.fillStyle = '#ffc629'; c.fillRect(0, 0, 1080, 1350)
  c.fillStyle = '#0b5d3f'; kotak(60, 60, 960, 1230, 44); c.fill()
  c.strokeStyle = '#fff'; c.lineWidth = 8; kotak(92, 92, 896, 1166, 24); c.stroke()
  c.fillStyle = '#ffc629'
  for (const [x, y] of [[136, 136], [944, 136], [136, 1214], [944, 1214]]) { c.beginPath(); c.arc(x, y, 13, 0, 7); c.fill() }
  c.textAlign = 'center'
  c.fillStyle = '#fff'
  c.font = `700 58px ${F}`; c.fillText('Skor Kebal Tipu saya', 540, 270)
  c.font = `800 390px ${F}`; c.fillText(String(skor), 540, 660)
  c.font = `600 52px ${F}`; c.fillText('dari 100', 540, 750)
  c.fillStyle = '#ffc629'; kotak(170, 820, 740, 140, 16); c.fill()
  c.fillStyle = '#10261d'; c.font = `800 74px ${F}`; c.fillText(pangkat(skor).nama, 540, 916)
  c.fillStyle = '#fff'; c.font = `500 46px ${F}`
  c.fillText(`Berani coba? Ada ${SKENARIO.length} pesan,`, 540, 1056); c.fillText('dan tidak semuanya penipuan.', 540, 1114)
  c.font = `800 50px ${F}`; c.fillText('SUSPECT', 540, 1210)
  return new Promise((ya, tidak) => el.toBlob((b) => (b ? ya(b) : tidak(new Error('kartu gagal dibuat'))), 'image/png'))
}

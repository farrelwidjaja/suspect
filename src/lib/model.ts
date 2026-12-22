/**
 * Model pengenal penipuan: regresi logistik yang dilatih oleh ml/latih.py.
 * Bobotnya ikut terpasang bersama aplikasi, jadi perhitungannya terjadi di perangkat ini.
 */
interface Bobot { b: number; s: number; f: string; w: number[] }
export interface Penilaian { peluang: number; kata: string[] }
export interface Model { nilai(teks: string): Penilaian }

const TAUTAN = /https?:?\/{0,2}\S+|www\.\S+|\b(?:[a-z0-9-]+\.)+(?:com|co|id|net|org|info|biz|me|io|ly|gl|app|dev|link|xyz|top|site|online|click|live|shop|store|vip|icu|cc|tk|ml|ga|cf|gq|web|contoh)\b(?:\/\S*)?/g

/** Samakan bentuk pesan. HARUS sama persis dengan ratakan() di ml/latih.py. */
export function ratakan(teks: string): string[] {
  return teks.toLowerCase().replaceAll('phonenumber', ' 081200000000 ')
    .replace(/\S*\.apk\b/g, ' zapk ')
    .replace(TAUTAN, ' zurl ')
    .replace(/([a-z])\.(?=[a-z])/g, '$1')
    .replace(/\brp\.?\s*[\d.,]+|\b\d+(?:[.,]\d+)?\s?(?:rb|ribu|jt|juta|milyar|miliar)\b/g, ' zuang ')
    .replace(/\+?\d[\dx\s-]{7,}[\dx]/g, ' ztelp ')
    .replace(/\d+/g, ' zangka ')
    .match(/[a-z]+/g) ?? []
}

/** Tiap fitur mencatat kata mana yang memunculkannya, supaya alasannya bisa ditunjukkan. */
function fitur(kata: string[]): Map<string, Set<number>> {
  const f = new Map<string, Set<number>>()
  const tambah = (k: string, ...i: number[]) => { const s = f.get(k) ?? f.set(k, new Set()).get(k)!; i.forEach((x) => s.add(x)) }
  kata.forEach((a, i) => {
    tambah('w ' + a, i)
    if (i + 1 < kata.length) tambah(`b ${a} ${kata[i + 1]}`, i, i + 1)
    const s = `_${a}_`
    for (const n of [3, 4]) for (let j = 0; j + n <= s.length; j++) tambah('c ' + s.slice(j, j + n), i)
  })
  return f
}

/** Kata sambung tidak ditampilkan sebagai alasan karena tidak membantu pembaca. */
const UMUM = new Set(['yang', 'atau', 'untuk', 'dari', 'dengan', 'anda', 'kamu', 'kami', 'saya', 'akan', 'dapat', 'bisa', 'pada', 'juga', 'nanti', 'sudah', 'kakak'])

export function buatModel(m: Bobot): Model {
  const bobot = new Map(m.f.split('|').map((f, i) => [f, m.w[i]]))
  return {
    nilai(teks) {
      const kata = ratakan(teks)
      const andil = new Array<number>(kata.length).fill(0)
      let jumlah = 0, aktif = 0
      for (const [f, asal] of fitur(kata)) {
        const w = bobot.get(f)
        if (w === undefined) continue
        aktif++; jumlah += w
        for (const i of asal) andil[i] += w / asal.size
      }
      const z = (jumlah * m.s) / Math.sqrt(Math.max(1, aktif)) + m.b
      const per = new Map<string, number>()
      kata.forEach((k, i) => { if (k.length > 3 && !UMUM.has(k) && !k.startsWith('z')) per.set(k, Math.max(per.get(k) ?? -Infinity, andil[i])) })
      const atas = [...per].filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k]) => k)
      return { peluang: aktif ? 1 / (1 + Math.exp(-z)) : 0, kata: atas }
    },
  }
}

let janji: Promise<Model> | undefined
/** Dimuat sebagai bagian aplikasi (bukan lewat permintaan data) saat layar periksa dibuka. */
export const muatModel = () => (janji ??= import('./model.json').then((x) => buatModel(x.default as Bobot)))

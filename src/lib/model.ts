/**
 * Dua model pengenal penipuan berukuran kecil, satu untuk tiap bahasa: regresi logistik yang dilatih oleh ml/latih.py dan ml/latih_inggris.py.
 * Bobotnya ikut terpasang bersama aplikasi, jadi perhitungannya terjadi di perangkat ini.
 */
interface Bobot { b: number; s: number; f: string; w: number[] }
/** andil: sumbangan kata pada nilai model (log-odds). Positif mendorong ke arah penipuan. */
export interface AndilKata { kata: string; andil: number }
/** 0 sedikit, 1 cukup, 2 sangat. Hanya untuk menerjemahkan angka menjadi kata biasa, tidak memengaruhi skor. */
export const kuatPengaruh = (andil: number) => (Math.abs(andil) >= 0.7 ? 2 : Math.abs(andil) >= 0.4 ? 1 : 0)
export interface Penilaian { peluang: number; kata: AndilKata[]; /** Rata-rata andil setiap kata, untuk mewarnai pesan. Tidak ikut menentukan skor. */ peta: Map<string, number> }
export interface Model { nilai(teks: string): Penilaian }

const TAUTAN = /https?:?\/{0,2}\S+|www\.\S+|\b(?:[a-z0-9-]+\.)+(?:com|co|id|net|org|info|biz|me|io|ly|gl|app|dev|link|xyz|top|site|online|click|live|shop|store|vip|icu|cc|tk|ml|ga|cf|gq|web|contoh)\b(?:\/\S*)?/g

const TAUTAN_EN = /https?:?\/{0,2}\S+|www\.\S+|\b(?:[a-z0-9-]+\.)+(?:com|co|id|net|org|info|biz|me|io|ly|gl|app|dev|link|xyz|top|site|online|click|live|shop|store|vip|icu|cc|tk|ml|ga|cf|gq|web|contoh|uk|gov|edu|au|nz|sg|za|cfd|sbs|buzz|fun|page)\b(?:\/\S*)?/g
const UANG_EN = /[$£€₹]\s?\d[\d.,]*(?:\s?(?:k|m|million|crore|lakh)\b)?|\b(?:rs|inr|usd|gbp|eur|aud|cad|ngn)\.?\s?\d[\d.,]*|\b\d[\d.,]*\s?(?:dollars?|pounds?|euros?|rupees|usd|gbp|inr|usdt|btc)\b/g
export type BahasaModel = 'id' | 'en'

/** Samakan bentuk pesan. HARUS sama persis dengan ratakan() di ml/latih.py, atau ratakan_inggris() di ml/latih_inggris.py. */
export function ratakan(teks: string, b: BahasaModel = 'id'): string[] {
  const awal = teks.toLowerCase().replaceAll('phonenumber', ' 081200000000 ')
    .replace(/\S*\.apk\b/g, ' zapk ')
    .replace(b === 'en' ? TAUTAN_EN : TAUTAN, ' zurl ')
    .replace(/([a-z])\.(?=[a-z])/g, '$1')
  return (b === 'en' ? awal.replace(UANG_EN, ' zuang ') : awal.replace(/\brp\.?\s*[\d.,]+|\b\d+(?:[.,]\d+)?\s?(?:rb|ribu|jt|juta|milyar|miliar)\b/g, ' zuang '))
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

/** Nama yang bisa dibaca untuk potongan yang diseragamkan oleh ratakan(). */
export const PENGGANTI: Record<string, { id: string; en: string }> = {
  zapk: { id: 'berkas .apk', en: 'an .apk file' }, zurl: { id: 'tautan', en: 'a link' }, zuang: { id: 'jumlah uang', en: 'an amount of money' },
  ztelp: { id: 'nomor telepon', en: 'a phone number' }, zangka: { id: 'angka', en: 'a number' },
}
/** Kata sambung tidak ditampilkan sebagai alasan karena tidak membantu pembaca. */
export const UMUM = new Set(['yang', 'atau', 'untuk', 'dari', 'dengan', 'anda', 'kamu', 'kami', 'saya', 'akan', 'dapat', 'bisa', 'pada', 'juga', 'nanti', 'sudah', 'kakak', 'ini', 'itu', 'dan', 'saja', 'kak', 'pun'])
const UMUM_EN = new Set('the and you your yours are is was were be been being have has had for from with that this these those it its of to in on at by or if as an a we our us i me my he she they them his her their will would can could do does did not no so but just than then there here when what who how all any some out up off over re ve ll am im also'.split(' '))
export const kataUmum = (b: BahasaModel) => (b === 'en' ? UMUM_EN : UMUM)

export function buatModel(m: Bobot, b: BahasaModel = 'id'): Model {
  const umum = kataUmum(b)
  const bobot = new Map(m.f.split('|').map((f, i) => [f, m.w[i]]))
  return {
    nilai(teks) {
      const kata = ratakan(teks, b)
      const andil = new Array<number>(kata.length).fill(0)
      let jumlah = 0, aktif = 0
      for (const [f, asal] of fitur(kata)) {
        const w = bobot.get(f)
        if (w === undefined) continue
        aktif++; jumlah += w
        for (const i of asal) andil[i] += w / asal.size
      }
      const z = (jumlah * m.s) / Math.sqrt(Math.max(1, aktif)) + m.b
      // Andil tiap kata memakai skala yang sama dengan z, jadi jumlah semua andil ditambah m.b persis sama dengan z.
      const skala = m.s / Math.sqrt(Math.max(1, aktif))
      const per = new Map<string, number>()
      kata.forEach((k, i) => { if (!umum.has(k) && (k.length > 2 || k in PENGGANTI)) per.set(k, (per.get(k) ?? 0) + andil[i] * skala) })
      const atas = [...per].map(([k, v]) => ({ kata: k, andil: v })).filter((x) => Math.abs(x.andil) >= 0.05).sort((a, b) => Math.abs(b.andil) - Math.abs(a.andil)).slice(0, 6)
      const kali = new Map<string, number>(), peta = new Map<string, number>()
      kata.forEach((k, i) => { kali.set(k, (kali.get(k) ?? 0) + 1); peta.set(k, (peta.get(k) ?? 0) + andil[i] * skala) })
      for (const [k, v] of peta) peta.set(k, v / kali.get(k)!)
      return { peluang: aktif ? 1 / (1 + Math.exp(-z)) : 0, kata: atas, peta }
    },
  }
}

const janji: Partial<Record<BahasaModel, Promise<Model>>> = {}
/** Dimuat sebagai bagian aplikasi (bukan lewat permintaan data). Kalau gagal, permintaan berikutnya mencoba lagi. */
export const muatModel = (b: BahasaModel): Promise<Model> => (janji[b] ??= (b === 'en' ? import('./model.en.json') : import('./model.json')).then((x) => buatModel(x.default as Bobot, b)).catch((e) => { delete janji[b]; throw e }))

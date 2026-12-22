import { createContext, useContext } from 'react'
import { SKENARIO, TAHAN, type Langkah, type Skenario } from '../data/skenario.ts'
import { INGGRIS, TAHAN_INGGRIS } from '../data/skenario.en.ts'
import { TEKS } from '../data/teks.ts'
import type { BahasaPesan } from './deteksi.ts'

export type Bahasa = 'id' | 'en'
const KUNCI = 'suspect:bahasa'

const ingat = (b: Bahasa) => { try { localStorage.setItem(KUNCI, b) } catch { /* mode privat */ } }

/** Urutan: tautan (?lang=en), pilihan terakhir pengunjung, lalu bahasa Indonesia. Bahasa dari tautan ikut diingat. */
export function bacaBahasa(): Bahasa {
  const tautan = new URLSearchParams(location.search).get('lang')
  if (tautan === 'en' || tautan === 'id') { ingat(tautan); return tautan }
  try { return localStorage.getItem(KUNCI) === 'en' ? 'en' : 'id' } catch { return 'id' }
}
export function simpanBahasa(b: Bahasa) {
  ingat(b)
  // Alamat ikut berubah supaya tautan yang disalin membuka bahasa yang sama.
  const u = new URL(location.href)
  if (b === 'en') u.searchParams.set('lang', 'en'); else u.searchParams.delete('lang')
  history.replaceState(null, '', u)
}

const gabungAlur = (asal: Langkah[] | undefined, t: { label: string; teks: string }[] | undefined) => asal?.map((l, i) => ({ ...l, ...t![i] }))

/** Skenario Inggris: teksnya diganti, sedangkan poin, urutan, dan jumlah uang tetap dari data asal. */
export const SKENARIO_INGGRIS: Skenario[] = SKENARIO.map((s) => {
  const t = INGGRIS[s.id]
  return {
    ...s, modus: t.modus, latar: t.latar, pengirim: t.pengirim, nomor: t.nomor, pesan: t.pesan, tanda: t.tanda, jam: s.jam.replace('.', ':'),
    lampiran: s.lampiran && { ...s.lampiran, ...t.lampiran },
    damai: s.damai && gabungAlur(s.damai, [t.damai!]),
    pilihan: Object.fromEntries(Object.entries(s.pilihan).map(([a, p]) => {
      const q = t.pilihan[a as keyof typeof t.pilihan]
      return [a, { ...p, ...q, alur: gabungAlur(p.alur, q.alur) }]
    })) as Skenario['pilihan'],
  }
})

const DATA = {
  id: { S: SKENARIO, tahan: TAHAN },
  en: { S: SKENARIO_INGGRIS, tahan: gabungAlur(TAHAN, [TAHAN_INGGRIS])! },
}
export const isiBahasa = (b: Bahasa) => ({ b, T: TEKS[b], ...DATA[b] })
export const KonteksBahasa = createContext(isiBahasa('id'))
/** b: kode bahasa, T: teks antarmuka, S: daftar skenario, tahan: adegan perisai. */
export const useBahasa = () => useContext(KonteksBahasa)

/** Kurs yang dibulatkan pada 22 Desember 2026. Dolar selalu ditulis sebagai perkiraan, lengkap dengan kurs dan tanggalnya. */
export const KURS = 18400
export const rupiah = (n: number, b: Bahasa) => 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, b === 'en' ? ',' : '.')
export const kiraDolar = (n: number) => `Our estimate: about US$${Math.max(1, Math.round(n / KURS)).toLocaleString('en-US')}, at a rounded rate of ${rupiah(KURS, 'en')} per US dollar on 22 December 2026.`

const INDO = new Set('yang dan di ke dari ini itu untuk dengan anda kamu kami saya aku akan sudah belum bisa ada tidak nggak gak jangan kak pak bu mas mbak nomor rekening kirim segera silakan mohon tolong hari atau juga kalau jika nanti sekarang lagi ya dong sih aja saja pada kepada siapa paket uang bayar hadiah selamat undangan pulsa kode masuk klik besok sore malam pagi jam mau minta dapat gratis info hubungi'.split(' '))
// Kata umum bahasa Inggris, lalu Spanyol, Portugis, Prancis, dan Jerman
const ASING = new Set('the you your is are was were to of and for this that with have has will from please click here account our we been not be in on at my it if or now dear customer hi hello can get won free send code verify bank call reply claim prize urgent congratulations won me text pay lost entry guaranteed week day hours earn work home needed experience risk within parcel investment loan money selected they them what when would could should about after before immediately suspended tu su cuenta el los las que para por una con hoy este sua seu conta não hoje envie você votre compte le les des est sur pour vous aujourd cliquez ihr ihre konto der die das und wird ist sie den nicht'.split(' '))
/** Benar kalau pesannya jelas bukan bahasa Indonesia. Kalau ragu, dianggap Indonesia supaya tetap diperiksa. */
export function bukanIndonesia(teks: string): boolean {
  const kata = teks.toLowerCase().match(/\p{L}+/gu) ?? []
  if (kata.length < 3) return false
  const latin = kata.filter((k) => /^[a-z]+$/.test(k))
  if (latin.length < kata.length / 2) return true
  const id = latin.filter((k) => INDO.has(k)).length, asing = kata.filter((k) => ASING.has(k)).length
  // Penipuan sering mencampur kata Inggris. Selama masih ada bagian Indonesia yang berarti, pesannya tetap diperiksa.
  return id === 0 ? asing >= 2 : asing >= 5 && asing > id * 4
}

const INGGRIS_UMUM = new Set('the you your yours is are was were am be been to of and for this that with have has had will would can could should from please click here account our we us not no in on at my me it its if or so but now dear customer hi hey hello get got send sent code pay paid today tonight tomorrow call reply message text just when what who how why where they them his her she he up out by as an a i do did does want need know time day week home work back new free won prize money bank card phone number mum mom dad thanks thank sorry love see come'.split(' '))
const ROMAN_JERMAN = new Set('tu su cuenta el los las que para por una con hoy este sua seu conta não hoje envie você votre compte le les des est sur pour vous aujourd cliquez ihr ihre konto der die das und wird ist sie den nicht mi del al se um uma os ao il di che per non lo ja een het van niet voor uw rekening bir ve için'.split(' '))
/** Menentukan model mana yang dipakai. Kalau ragu antara Indonesia dan Inggris, dianggap Indonesia supaya perilaku lamanya tidak berubah. */
export function kenaliBahasa(teks: string): BahasaPesan {
  const kata = teks.toLowerCase().match(/\p{L}+/gu) ?? []
  const latin = kata.filter((k) => /^[a-z]+$/.test(k))
  if (kata.length >= 3 && latin.length < kata.length / 2) return 'lain'
  const id = latin.filter((k) => INDO.has(k)).length, en = latin.filter((k) => INGGRIS_UMUM.has(k)).length
  const asing = kata.filter((k) => ROMAN_JERMAN.has(k) && !INGGRIS_UMUM.has(k)).length
  if (id === 0 ? en < (kata.length > 3 ? 2 : 1) && asing < 2 : !bukanIndonesia(teks)) return 'id'
  return en > asing ? 'en' : asing ? 'lain' : 'id'
}

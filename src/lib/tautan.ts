/**
 * Pemeriksa tautan. Hanya membaca tulisan alamatnya di perangkat: tautan tidak pernah dibuka dan tidak ada permintaan keluar.
 * Ini aturan yang bisa dijelaskan satu per satu, bukan AI yang dilatih, dan aplikasi mengatakannya kepada pengguna.
 */
import { MEREK, type Merek } from '../data/domain.ts'
import type { Tingkat } from './deteksi.ts'

export type IdTanda = 'merek' | 'ejaan' | 'subdomain' | 'negara' | 'aksara' | 'ip' | 'pengguna' | 'skema' | 'pendek' | 'akhiran' | 'umpan' | 'umpanjalur' | 'strip' | 'panjang' | 'http' | 'apk' | 'port' | 'alih' | 'numpang' | 'merekjalur' | 'asing'
export interface TandaTautan { id: IdTanda; bobot: number; /** Bagian alamat atau nama merek yang disebut dalam penjelasan. */ apa?: string; merek?: string; resmi?: string }
/** Alamat dipecah supaya pengguna melihat bagian mana yang menentukan pemilik situs. */
export interface Bagian { jenis: 'skema' | 'pengguna' | 'sub' | 'domain' | 'port' | 'jalur'; teks: string }
export type HasilTautan =
  | { jenis: 'kosong' | 'bukan' }
  | { jenis: 'tautan'; skor: number; tingkat: Tingkat; resmi?: string; pemerintah?: boolean; domain: string; bagian: Bagian[]; tanda: TandaTautan[] }

export const BOBOT: Record<IdTanda, number> = {
  merek: 72, ejaan: 74, subdomain: 74, negara: 44, aksara: 66, ip: 68, pengguna: 62, skema: 85, pendek: 40, akhiran: 30, umpan: 34, umpanjalur: 16,
  strip: 24, panjang: 18, http: 10, apk: 64, port: 16, alih: 36, numpang: 30, merekjalur: 34, asing: 10,
}

const AKHIRAN_DUA = new Set('co.id go.id ac.id or.id web.id sch.id net.id my.id biz.id desa.id mil.id ponpes.id co.uk org.uk ac.uk gov.uk com.au net.au org.au com.sg com.my com.ph com.vn co.th co.jp co.kr co.in com.br com.cn com.hk com.tw com.tr com.mx co.nz co.za'.split(' '))
/** Siapa pun bisa membuat halaman gratis di bawah alamat ini, jadi pemiliknya bukan perusahaan yang namanya tertulis di domain. */
const NUMPANG = new Set('blogspot.com web.app firebaseapp.com github.io netlify.app vercel.app pages.dev workers.dev weebly.com wixsite.com wordpress.com glitch.me herokuapp.com onrender.com ngrok.io ngrok-free.app r2.dev duckdns.org carrd.co webflow.io framer.website my.canva.site'.split(' '))
const NUMPANG_JALUR = /^(?:sites\.google\.com|docs\.google\.com\/forms|forms\.office\.com)/
const PENDEK = new Set('bit.ly s.id tinyurl.com cutt.ly t.co rebrand.ly is.gd v.gd linktr.ee shorturl.at t.ly rb.gy ow.ly buff.ly goo.gl lynk.id heylink.me msha.ke bitly.com tiny.cc shorturl.asia'.split(' '))
const AKHIRAN = new Set('xyz top icu cfd sbs buzz click live shop vip fun cc tk ml ga cf gq link site online store pw rest monster quest zip mov lol bond cyou win bid loan work support help'.split(' '))
const UMPAN = 'login masuk signin verifikasi verify verif otp pin password sandi akun account hadiah undian menang pemenang giveaway klaim claim bonus gratis free promo voucher kaget saldo cair pencairan bansos bantuan refund pengembalian blokir diblokir aktivasi update perbarui konfirmasi confirm secure security keamanan resmi official layanan customer cs tarif pajak denda tertahan bayar payment pembayaran checkout billing reward event undangan resi paket cek'.split(' ')
const KUAT = new Set('login signin verifikasi verify verif otp pin password sandi hadiah undian menang pemenang giveaway klaim claim bonus gratis kaget cair pencairan bansos refund pengembalian blokir diblokir aktivasi konfirmasi confirm reward billing akun account'.split(' '))
/** Kata yang boleh menempel pada nama merek pendek, misalnya "promobca" atau "brimobile". Selain itu, "bri" di dalam "brilian" tidak dihitung. */
const TEMPEL = new Set([...UMPAN, 'mobile', 'app', 'apps', 'online', 'indonesia', 'id', 'digital', 'bank', 'pay', 'care', 'center', 'info', 'baru', 'web', 'net', 'my', 'klik', 'ku', 'express', 'track', 'tracking', 'cod', 'kurir', 'order', 'shop', 'store', 'umkm', 'kredit', 'pinjaman'])

const SERUPA: Record<string, string> = { 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'ԁ': 'd', 'һ': 'h', 'ո': 'n', 'ο': 'o', 'α': 'a', 'ν': 'v', 'ι': 'i', 'κ': 'k', 'τ': 't', 'ρ': 'p', 'ı': 'i', 'ɡ': 'g', 'к': 'k', 'т': 't', 'м': 'm', 'в': 'b', 'н': 'h' }
const kerangka = (t: string) => [...t.normalize('NFKD').replace(/[\u0300-\u036f]/g, '')].map((h) => SERUPA[h] ?? h).join('')
const angkaJadiHuruf = (t: string) => t.replace(/0/g, 'o').replace(/3/g, 'e').replace(/4/g, 'a').replace(/5/g, 's').replace(/7/g, 't').replace(/rn/g, 'm').replace(/vv/g, 'w')

/** Jarak ejaan, dengan dua huruf bertukar tempat dihitung satu. */
export function jarak(a: string, b: string): number {
  if (Math.abs(a.length - b.length) > 2) return 9
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)])
  for (let j = 1; j <= b.length; j++) d[0][j] = j
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1)
  }
  return d[a.length][b.length]
}

const cocokDomain = (host: string, d: string) => host === d || host.endsWith('.' + d)
/** Memecah "klaimdanakaget" menjadi kata-kata yang dikenal. Benar kalau seluruh sisanya habis terpakai. */
const habis = (t: string): boolean => t.length > 40 ? false : t === '' || /^\d+$/.test(t) || [...Array(t.length)].some((_, i) => TEMPEL.has(t.slice(0, i + 1)) && habis(t.slice(i + 1)))

/** Nama merek yang tertulis di potongan alamat. */
function cariMerek(teks: string): { merek: Merek; tepat: boolean } | undefined {
  const kata = teks.split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const berumpan = kata.some((k) => UMPAN.includes(k))
  for (const m of MEREK) for (const k of m.kunci) for (const w of kata) {
    if (w === k) { if (!m.samar || berumpan || kata.length === 1) return { merek: m, tepat: kata.length === 1 }; continue }
    const i = w.indexOf(k)
    if (i < 0) continue
    const sisa = habis(w.slice(0, i)) && habis(w.slice(i + k.length))
    if (sisa || (k.length >= 6 && !m.samar)) return { merek: m, tepat: false }
  }
}

/** Nama yang ejaannya hampir sama dengan merek: angka pengganti huruf, satu huruf berbeda, atau huruf tertukar. */
function cariEjaan(teks: string): Merek | undefined {
  for (const w of teks.split(/[^\p{L}\p{N}]+/u).filter((x) => x.length >= 3)) {
    // Huruf l, I, dan angka 1 tampak sama di banyak ponsel, jadi disamakan dulu
    const rata = (x: string) => angkaJadiHuruf(x).replace(/[1i|]/g, 'l')
    const bersih = rata(w)
    for (const m of MEREK) for (const k of m.kunci) {
      if (w === k) continue
      if (bersih === rata(k)) return m
      if (m.samar && k.length < 8) continue
      if (k.length >= 5 && jarak(bersih, rata(k)) <= (k.length >= 9 ? 2 : 1)) return m
    }
  }
}

/** Mengambil tautan dari tempelan, termasuk yang ditulis tanpa https atau dengan titik dalam kurung siku. */
function ambil(teks: string): string | undefined {
  const t = teks.trim().replace(/\[\.\]|\(\.\)/g, '.').replace(/^hxxp/i, 'http')
  if (/^(?:javascript|data|vbscript|intent|file):/i.test(t)) return t
  for (const k of t.split(/\s+/)) {
    const x = k.replace(/^[<("'“‘[]+/, (m) => (k.startsWith('[') ? m : '')).replace(/[>)"'”’,;!?]+$/, '')
    if (/^[a-z][a-z0-9+.-]*:/i.test(x) && !/^https?:/i.test(x) && !/^[^/:]+\.[a-z]{2,}:\d/i.test(x)) continue
    if (/^https?:\/\/[^/\s]/i.test(x)) return x
    if (/^[^\s/@:]+@[^\s/]+$/.test(x)) continue
    if (/^(?:[\p{L}\p{N}](?:[\p{L}\p{N}-]*[\p{L}\p{N}])?\.)+(?:\p{L}[\p{L}\p{N}-]+|\d{1,3})(?::\d+)?(?:[/?#]|$)/u.test(x)) return x
  }
}

const buka = (t: string) => { try { return decodeURIComponent(t) } catch { return t } }

export function periksaTautan(masukan: string): HasilTautan {
  if (!masukan.trim()) return { jenis: 'kosong' }
  const asal = ambil(masukan.slice(0, 20000))
  if (!asal) return { jenis: 'bukan' }
  const tanda: TandaTautan[] = []
  const tambah = (id: IdTanda, isi: Omit<TandaTautan, 'id' | 'bobot'> = {}) => { if (!tanda.some((x) => x.id === id)) tanda.push({ id, bobot: BOBOT[id], ...isi }) }

  const berbahaya = asal.match(/^(javascript|data|vbscript|intent|file):/i)
  if (berbahaya) {
    tambah('skema', { apa: berbahaya[1].toLowerCase() + ':' })
    return { jenis: 'tautan', skor: BOBOT.skema, tingkat: 'tinggi', domain: '', bagian: [{ jenis: 'skema', teks: berbahaya[0] }, { jenis: 'jalur', teks: asal.slice(berbahaya[0].length) }], tanda }
  }

  const m = asal.match(/^(https?:\/\/)?([^/?#\\]*)([\s\S]*)$/i)!
  const skema = m[1] ?? '', kuasa = m[2], jalur = m[3]
  const at = kuasa.lastIndexOf('@')
  const pengguna = at >= 0 ? kuasa.slice(0, at + 1) : ''
  const inang = kuasa.slice(at + 1)
  const [, hostAsal, port = ''] = inang.match(/^(\[[^\]]*\]|[^:]*)(:.*)?$/) ?? [, inang, '']
  const host = buka(hostAsal!).toLowerCase().replace(/\.+$/, '')
  if (!host || !/[\p{L}\p{N}]/u.test(host)) return { jenis: 'bukan' }

  const ip = /^\[/.test(host) || /^\d{1,3}(?:\.\d{1,3}){3}$/.test(host) || /^(?:0x[\da-f]+|\d{8,10})$/.test(host)
  if (!ip && !/^[^.]+(?:\.[^.]+)+$/.test(host)) return { jenis: 'bukan' }
  const potong = host.split('.')
  const dua = potong.slice(-2).join('.'), tiga = potong.slice(-3).join('.')
  const domain = ip ? host : AKHIRAN_DUA.has(dua) || NUMPANG.has(dua) || NUMPANG.has(tiga) ? potong.slice(NUMPANG.has(tiga) ? -4 : -3).join('.') : dua
  const sub = host.slice(0, Math.max(0, host.length - domain.length))
  const bagian = ([
    { jenis: 'skema', teks: skema }, { jenis: 'pengguna', teks: pengguna }, { jenis: 'sub', teks: sub }, { jenis: 'domain', teks: domain }, { jenis: 'port', teks: port }, { jenis: 'jalur', teks: jalur },
  ] as Bagian[]).filter((b) => b.teks)

  const pemilik = MEREK.find((x) => x.domain.some((d) => cocokDomain(host, d)))
  const pemerintah = /(?:^|\.)go\.id$/.test(host) && potong.length > 2
  const numpang = NUMPANG_JALUR.test(host + jalur) || NUMPANG.has(dua) || NUMPANG.has(tiga)

  if (pengguna) tambah('pengguna', { apa: domain })
  if (/^https?:\/\//i.test(buka(jalur).slice(1).replace(/^[^=]*=/, '')) || /[?&](?:url|u|q|redirect|redirect_uri|next|continue|dest|target)=(?:https?:|%68|\/\/|https?%3a)/i.test(jalur)) tambah('alih')
  if (/\.apk(?:$|[?#])/i.test(jalur)) tambah('apk')
  if (port && !/^:(?:80|443)?$/.test(port)) tambah('port', { apa: port.slice(1) })
  if (/^http:/i.test(skema)) tambah('http')
  if (numpang) tambah('numpang', { apa: NUMPANG_JALUR.test(host + jalur) ? host : dua })

  if (!pemilik && !pemerintah) {
    const label = domain.split('.')[0], akhiran = potong.at(-1)!
    if (ip) tambah('ip', { apa: host })
    else {
      const rangka = kerangka(host)
      if (/[^\x00-\x7f]/.test(host) || host.includes('xn--')) {
        const tiruan = cariMerek(rangka.split('.').slice(0, -1).join('.'))
        tambah('aksara', { merek: tiruan?.merek.nama, resmi: tiruan?.merek.domain[0] })
      }
      if (PENDEK.has(domain)) tambah('pendek', { apa: domain })
      else {
        const diDomain = cariMerek(label)
        const subBersih = sub.replace(/^www\./, '').replace(/\.$/, '')
        const penuh = MEREK.find((x) => x.domain.some((d) => (subBersih + '.').includes(d + '.')))
        const diSub = penuh ?? (subBersih ? cariMerek(subBersih.replace(/\./g, '-'))?.merek : undefined)
        if (diSub) tambah('subdomain', { apa: domain, merek: diSub.nama, resmi: diSub.domain[0] })
        if (diDomain) {
          const info = { merek: diDomain.merek.nama, resmi: diDomain.merek.domain[0], apa: domain }
          tambah(diDomain.tepat && diDomain.merek.kunci.includes(label) ? 'negara' : 'merek', info)
        } else {
          const e = cariEjaan(label)
          if (e) tambah('ejaan', { merek: e.nama, resmi: e.domain[0], apa: domain })
        }
        if (AKHIRAN.has(akhiran)) tambah('akhiran', { apa: '.' + akhiran })
        const strip = (label.match(/-/g) ?? []).length, angka = (label.match(/\d/g) ?? []).length
        if (strip >= 2 || angka >= 4) tambah('strip')
        if (host.length > 45 || potong.length >= 5) tambah('panjang')
      }
    }
    const kataInang = host.split(/[^\p{L}\p{N}]+/u), kataJalur = buka(jalur).toLowerCase().split(/[^\p{L}\p{N}]+/u)
    const umpanInang = kataInang.filter((k) => KUAT.has(k)), umpanJalur = kataJalur.filter((k) => UMPAN.includes(k))
    if (umpanInang.length && !ip) tambah('umpan', { apa: [...new Set(umpanInang)].slice(0, 3).join(', ') })
    if (umpanJalur.length) tambah('umpanjalur', { apa: [...new Set(umpanJalur)].slice(0, 3).join(', ') })
    const diJalur = cariMerek(buka(jalur).toLowerCase().slice(0, 300))
    if (diJalur && !tanda.some((x) => x.merek)) tambah('merekjalur', { merek: diJalur.merek.nama, resmi: diJalur.merek.domain[0] })
    if (!PENDEK.has(domain)) tambah('asing', { apa: domain })
  }

  let aman = 1
  for (const x of tanda) aman *= 1 - x.bobot / 100
  const skor = Math.min(99, tanda.length ? Math.round((1 - aman) * 100) : 2)
  tanda.sort((a, b) => b.bobot - a.bobot)
  return { jenis: 'tautan', skor, tingkat: skor >= 60 ? 'tinggi' : skor >= 30 ? 'sedang' : 'rendah', resmi: pemilik?.nama, pemerintah, domain, bagian, tanda }
}

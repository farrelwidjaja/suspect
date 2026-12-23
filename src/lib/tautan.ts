/**
 * Pemeriksa tautan. Hanya membaca tulisan alamatnya di perangkat: tautan tidak pernah dibuka dan tidak ada permintaan keluar.
 * Ini aturan yang bisa dijelaskan satu per satu, bukan AI yang dilatih, dan aplikasi mengatakannya kepada pengguna.
 */
import { BELUM_DIPERIKSA, MEREK, type Merek } from '../data/domain.ts'

export type IdTanda = 'merek' | 'ejaan' | 'subdomain' | 'negara' | 'aksara' | 'aksaralain' | 'siluman' | 'ip' | 'pengguna' | 'skema' | 'pendek' | 'obrolan' | 'akhiran' | 'umpan' | 'umpanganda' | 'umpanjalur' | 'strip' | 'angka' | 'panjang' | 'http' | 'apk' | 'berkasganda' | 'berkasinang' | 'port' | 'alih' | 'numpang' | 'masuknumpang' | 'merekjalur' | 'rahasia' | 'asing'
/** Golongan kata umpan, supaya alasannya bisa menjelaskan kenapa kata itu dipakai. */
export type Umpan = 'masuk' | 'hadiah' | 'tagihan' | 'takut' | 'percaya'
export interface TandaTautan { id: IdTanda; bobot: number; /** Bagian alamat atau nama merek yang disebut dalam penjelasan. */ apa?: string; merek?: string; resmi?: string; golongan?: Umpan }
/** Alamat dipecah supaya pengguna melihat bagian mana yang menentukan pemilik situs. */
export interface Bagian { jenis: 'skema' | 'pengguna' | 'sub' | 'domain' | 'akhiran' | 'port' | 'jalur' | 'parameter'; teks: string }
/** resmi: domainnya ada di daftar atau milik pemerintah, dan tidak ada tanda berat. Tidak ada vonis "aman". Domain yang tidak dikenal selalu hati-hati. */
export type Vonis = 'resmi' | 'hati' | 'bahaya'
export type HasilTautan =
  | { jenis: 'kosong' | 'bukan' }
  | { jenis: 'tautan'; skor: number; vonis: Vonis; resmi?: string; pemerintah?: boolean; /** Merek yang ditiru, untuk pembanding dengan domain resminya. */ ditiru?: Merek; /** Alamat kedua yang tersembunyi di dalamnya. */ tujuan?: string; pendek?: boolean; domain: string; bagian: Bagian[]; tanda: TandaTautan[] }

export const BOBOT: Record<IdTanda, number> = {
  merek: 72, ejaan: 74, subdomain: 74, negara: 44, aksara: 66, aksaralain: 20, siluman: 66, ip: 68, pengguna: 62, skema: 85, pendek: 40, obrolan: 30, akhiran: 30, umpan: 34, umpanganda: 52, umpanjalur: 16,
  strip: 24, angka: 24, panjang: 18, http: 10, apk: 64, berkasganda: 78, berkasinang: 44, port: 16, alih: 36, numpang: 30, masuknumpang: 58, merekjalur: 34, rahasia: 34, asing: 10,
}
/** Tanda yang membuat domain resmi pun tidak lagi disebut resmi, karena yang terbuka atau pembuat halamannya bisa orang lain. */
const BERAT = new Set<IdTanda>(['pengguna', 'alih', 'numpang', 'masuknumpang', 'apk', 'berkasganda', 'port', 'siluman'])

const AKHIRAN_DUA = new Set('co.id go.id ac.id or.id web.id sch.id net.id my.id biz.id desa.id mil.id ponpes.id co.uk org.uk ac.uk gov.uk com.au net.au org.au com.sg com.my com.ph com.vn co.th co.jp co.kr co.in com.br com.cn com.hk com.tw com.tr com.mx co.nz co.za'.split(' '))
/** Siapa pun bisa membuat halaman gratis di bawah alamat ini, jadi pemiliknya bukan perusahaan yang namanya tertulis di domain. */
const NUMPANG = new Set('blogspot.com web.app firebaseapp.com github.io netlify.app vercel.app pages.dev workers.dev weebly.com wixsite.com wordpress.com glitch.me herokuapp.com onrender.com ngrok.io ngrok-free.app r2.dev duckdns.org carrd.co webflow.io framer.website my.canva.site'.split(' '))
const NUMPANG_JALUR = /^(?:sites\.google\.com|(?:docs|drive)\.google\.com\/|forms\.office\.com)/
const PENDEK = new Set('bit.ly s.id tinyurl.com cutt.ly t.co rebrand.ly is.gd v.gd linktr.ee shorturl.at t.ly rb.gy ow.ly buff.ly goo.gl lynk.id heylink.me msha.ke bitly.com tiny.cc shorturl.asia forms.gle lnkd.in'.split(' '))
const AKHIRAN = new Set('xyz top icu cfd sbs buzz click live shop vip fun cc tk ml ga cf gq link site online store pw rest monster quest zip mov lol bond cyou win bid loan work support help'.split(' '))
/** Tautan ini membuka obrolan dengan sebuah nomor atau akun, bukan situs. */
const OBROLAN = new Set(['wa.me', 't.me', 'm.me'])
const pecah = (t: string) => t.split(' ')
const GOLONGAN: Record<Umpan, string[]> = {
  masuk: pecah('login masuk signin logon verifikasi verify verif verification otp pin password passcode sandi akun account konfirmasi confirm aktivasi activate update perbarui pembaruan kyc wallet identity'),
  hadiah: pecah('hadiah undian menang pemenang winner prize giveaway klaim claim bonus gratis free promo voucher kaget saldo cair pencairan bansos bantuan reward gift lucky airdrop event lelang subsidi'),
  tagihan: pecah('tarif pajak denda tilang tertahan bayar pay payment pembayaran checkout billing invoice tagihan unpaid fee overdue toll refund pengembalian paket parcel redelivery held resi customs undangan'),
  takut: pecah('blokir diblokir terblokir suspended suspend locked unlock restore recover recovery limited urgent alert notice peringatan'),
  percaya: pecah('secure security keamanan resmi official layanan customer cs support bantuan help service'),
}
const golongan = (k: string) => (Object.keys(GOLONGAN) as Umpan[]).find((g) => GOLONGAN[g].includes(k))
const UMPAN = [...new Set([...Object.values(GOLONGAN).flat(), 'cek'])]
/** Kata yang jarang dipakai perusahaan sebagai nama domainnya sendiri. */
const KUAT = new Set([...GOLONGAN.masuk, ...GOLONGAN.hadiah, ...GOLONGAN.takut, ...pecah('denda tilang tertahan refund pengembalian billing invoice tagihan unpaid fee overdue toll redelivery held undangan secure')].filter((k) => !pecah('promo event saldo free wallet bantuan lelang gift notice alert').includes(k)))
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
    const sisa = habis(w.slice(0, i)) && habis(w.slice(i + k.length)) && (!m.samar || berumpan || UMPAN.some((u) => u.length > 2 && w.replace(k, ' ').includes(u)))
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

/** Mengubah penulisan xn-- kembali menjadi huruf aslinya (RFC 3492), supaya huruf mirip dari alfabet lain tetap terlihat. */
export function bacaPuny(label: string): string {
  if (!/^xn--/.test(label)) return label
  const isi = label.slice(4), batas = isi.lastIndexOf('-')
  const keluar = batas > 0 ? [...isi.slice(0, batas)].map((h) => h.charCodeAt(0)) : []
  let n = 128, i = 0, bias = 72
  for (let p = batas > 0 ? batas + 1 : 0; p < isi.length;) {
    const lama = i
    for (let w = 1, k = 36; ; k += 36) {
      if (p >= isi.length) return label
      const c = isi.charCodeAt(p++), d = c >= 97 && c <= 122 ? c - 97 : c >= 48 && c <= 57 ? c - 22 : -1
      if (d < 0) return label
      i += d * w
      const t = k <= bias ? 1 : k >= bias + 26 ? 26 : k - bias
      if (d < t) break
      w *= 36 - t
      if (w > 2 ** 40) return label
    }
    const panjang = keluar.length + 1
    let delta = lama === 0 ? Math.floor((i - lama) / 700) : (i - lama) >> 1, k = 0
    delta += Math.floor(delta / panjang)
    while (delta > 455) { delta = Math.floor(delta / 35); k += 36 }
    bias = k + Math.floor((36 * delta) / (delta + 38))
    n += Math.floor(i / panjang); i %= panjang
    if (n > 0x10ffff) return label
    keluar.splice(i++, 0, n)
  }
  return keluar.length ? String.fromCodePoint(...keluar) : label
}

const TAK_TERLIHAT = /[\u00AD\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g

/** Mengambil tautan dari tempelan, termasuk yang ditulis tanpa https atau dengan titik dalam kurung siku. */
function ambil(teks: string): string | undefined {
  const t = teks.trim().replace(/\[\.\]|\(\.\)/g, '.').replace(/^hxxp/i, 'http').replace(/^(https?:)[\\/]{2,}/i, '$1//')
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
const APLIKASI = /\.(apk|apks|xapk|exe|msi|scr|bat|cmd|vbs|dmg|jar)$/i
const BERKAS_GANDA = /\.(pdf|jpe?g|png|gif|docx?|xlsx?|pptx?|txt|mp4)[._ -]*\.(apk|apks|xapk|exe|msi|scr|bat|cmd|vbs|js|jar|zip|rar|html?)$/i
const RAHASIA = /[?&](otp|pin|password|passwd|sandi|cvv|cvc|nik|ktp|no_?kartu|card_?(?:number|no)?)=/i

export function periksaTautan(masukan: string, dalam = 0): HasilTautan {
  if (!masukan.trim()) return { jenis: 'kosong' }
  const siluman = TAK_TERLIHAT.test(masukan.trim().split(/\s/)[0])
  const asal = ambil(masukan.slice(0, 20000).replace(TAK_TERLIHAT, ''))
  if (!asal) return { jenis: 'bukan' }
  const tanda: TandaTautan[] = []
  let ditiru: Merek | undefined
  const tambah = (id: IdTanda, isi: Omit<TandaTautan, 'id' | 'bobot'> = {}) => { if (!tanda.some((x) => x.id === id)) tanda.push({ id, bobot: BOBOT[id], ...isi }) }
  const tiru = (m: Merek) => { ditiru ??= m; return { merek: m.nama, resmi: m.domain[0] } }

  const berbahaya = asal.match(/^(javascript|data|vbscript|intent|file):/i)
  if (berbahaya) {
    tambah('skema', { apa: berbahaya[1].toLowerCase() + ':' })
    return { jenis: 'tautan', skor: BOBOT.skema, vonis: 'bahaya', domain: '', bagian: [{ jenis: 'skema', teks: berbahaya[0] }, { jenis: 'jalur', teks: asal.slice(berbahaya[0].length) }], tanda }
  }

  const m = asal.match(/^(https?:\/\/)?([^/?#\\]*)([^?#]*)([\s\S]*)$/i)!
  const skema = m[1] ?? '', kuasa = m[2], jalur = m[3], parameter = m[4]
  const at = kuasa.lastIndexOf('@')
  const pengguna = at >= 0 ? kuasa.slice(0, at + 1) : ''
  const inang = kuasa.slice(at + 1)
  const [, hostAsal, port = ''] = inang.match(/^(\[[^\]]*\]|[^:]*)(:.*)?$/) ?? [, inang, '']
  const host = buka(hostAsal!).toLowerCase().replace(/\.+$/, '').split('.').map(bacaPuny).join('.')
  if (!host || !/[\p{L}\p{N}]/u.test(host)) return { jenis: 'bukan' }

  const ip = /^\[/.test(host) || /^(?:\d+\.){1,3}\d+$/.test(host) || /^(?:0x[\da-f]+|\d{8,10})$/.test(host)
  if (!ip && !/^[^.]+(?:\.[^.]+)+$/.test(host)) return { jenis: 'bukan' }
  const potong = host.split('.')
  const dua = potong.slice(-2).join('.'), tiga = potong.slice(-3).join('.')
  const akhiranGanda = AKHIRAN_DUA.has(dua) ? dua : NUMPANG.has(tiga) ? tiga : NUMPANG.has(dua) ? dua : potong.at(-1)!
  const jumlahAkhiran = akhiranGanda.split('.').length
  const domain = ip ? host : potong.slice(-jumlahAkhiran - 1).join('.')
  const sub = host.slice(0, Math.max(0, host.length - domain.length))
  const nama = ip || domain.length <= akhiranGanda.length ? domain : domain.slice(0, -akhiranGanda.length - 1)
  const bagian = ([
    { jenis: 'skema', teks: skema }, { jenis: 'pengguna', teks: pengguna }, { jenis: 'sub', teks: sub }, { jenis: 'domain', teks: nama }, { jenis: 'akhiran', teks: nama === domain ? '' : '.' + akhiranGanda },
    { jenis: 'port', teks: port }, { jenis: 'jalur', teks: jalur }, { jenis: 'parameter', teks: parameter },
  ] as Bagian[]).filter((b) => b.teks)

  const pemilik = MEREK.find((x) => x.domain.some((d) => cocokDomain(host, d)))
  const pemerintah = /(?:^|\.)go\.id$/.test(host) && potong.length > 2
  const numpang = NUMPANG_JALUR.test(host + jalur) || NUMPANG.has(dua) || NUMPANG.has(tiga)
  const jalurTerang = buka(jalur), semua = jalurTerang + buka(parameter)
  const kataJalur = semua.toLowerCase().slice(0, 2000).split(/[^\p{L}\p{N}]+/u)
  const umpanJalur = [...new Set(kataJalur.filter((k) => UMPAN.includes(k)))]

  if (siluman) tambah('siluman')
  if (pengguna) tambah('pengguna', { apa: domain })
  // Alamat kedua di dalam alamat pertama, misalnya situs.com/url?q=https://tujuan
  const kedua = semua.match(/(?:[?&][^=&#]*=|\/)(https?:\/\/[^\s&]+)/i)?.[1] ?? buka(semua).match(/[?&][^=&#]*=(https?:\/\/[^\s&]+)/i)?.[1]
  const tujuan = kedua && dalam < 2 ? periksaTautan(kedua, dalam + 1) : undefined
  if (kedua) tambah('alih', { apa: tujuan?.jenis === 'tautan' ? tujuan.domain : undefined })
  const ujung = jalurTerang.replace(/\/+$/, '')
  const ganda = ujung.match(BERKAS_GANDA), aplikasi = ujung.match(APLIKASI)
  if (ganda) tambah('berkasganda', { apa: `.${ganda[1]}.${ganda[2]}`.toLowerCase() })
  if (aplikasi) tambah('apk', { apa: aplikasi[0].toLowerCase() })
  if (port && !/^:(?:80|443)?$/.test(port)) tambah('port', { apa: port.slice(1) })
  if (/^http:/i.test(skema)) tambah('http')
  if (numpang) {
    const layanan = NUMPANG_JALUR.test(host + jalur) ? host : akhiranGanda
    tambah('numpang', { apa: layanan })
    const kuat = [...host.split(/[^\p{L}\p{N}]+/u), ...kataJalur].filter((k) => KUAT.has(k))
    if (kuat.length) tambah('masuknumpang', { apa: [...new Set(kuat)].slice(0, 3).join(', ') })
  }

  if (!pemilik && !pemerintah) {
    const label = nama.split('.').at(-1)!, akhiran = potong.at(-1)!
    if (ip) tambah('ip', { apa: host })
    else {
      if (/[^\x00-\x7f]/.test(host)) {
        const tiruan = cariMerek(kerangka(host).split('.').slice(0, -1).join('.'))?.merek
        const campur = host.split('.').some((l) => /[a-z]/.test(l) && /[^\x00-\x7f]/.test(l))
        if (tiruan || campur) tambah('aksara', tiruan ? tiru(tiruan) : {})
        else tambah('aksaralain')
      }
      if (OBROLAN.has(domain)) tambah('obrolan', { apa: jalurTerang.replace(/^\/|\/$/g, '') })
      else if (PENDEK.has(domain)) tambah('pendek', { apa: domain })
      else {
        const diDomain = cariMerek(label)
        const subBersih = sub.replace(/^www\./, '').replace(/\.$/, '')
        const penuh = MEREK.find((x) => x.domain.some((d) => ('.' + subBersih + '.').includes('.' + d + '.')))
        const diSub = penuh ?? (subBersih ? cariMerek(subBersih.replace(/\./g, '-'))?.merek : undefined)
        if (diSub) tambah('subdomain', { ...tiru(diSub), apa: domain })
        if (diDomain) tambah(diDomain.tepat && diDomain.merek.kunci.includes(label) && !numpang ? 'negara' : 'merek', { ...tiru(diDomain.merek), apa: domain })
        else {
          const e = cariEjaan(label)
          if (e) tambah('ejaan', { ...tiru(e), apa: domain })
        }
        if (AKHIRAN.has(akhiran)) tambah('akhiran', { apa: '.' + akhiran })
        const mirip = host.match(/(?:^|[.-])(pdf|jpe?g|png|docx?|xlsx?|apk)(?=[.-])/)?.[1] ?? (/^(?:zip|mov)$/.test(akhiran) ? akhiran : undefined)
        if (mirip) tambah('berkasinang', { apa: '.' + mirip })
        if ((label.match(/-/g) ?? []).length >= 2) tambah('strip')
        if ((label.match(/\d/g) ?? []).length >= 4) tambah('angka', { apa: label.match(/\d+/g)!.sort((x, y) => y.length - x.length)[0] })
        if (host.length > 45 || potong.length >= 5) tambah('panjang')
      }
    }
    if (!ip) {
      const umpanInang = [...new Set(host.split(/[^\p{L}\p{N}]+/u).filter((k) => KUAT.has(k)))]
      const g = umpanInang.length ? golongan(umpanInang[0]) : undefined
      if (umpanInang.length) tambah(umpanInang.length > 1 ? 'umpanganda' : 'umpan', { apa: umpanInang.slice(0, 3).join(', '), golongan: g })
    }
    if (umpanJalur.length) tambah('umpanjalur', { apa: umpanJalur.slice(0, 3).join(', '), golongan: golongan(umpanJalur[0]) })
    const rahasia = buka(parameter).match(RAHASIA)
    if (rahasia) tambah('rahasia', { apa: rahasia[1] })
    const diJalur = cariMerek(semua.toLowerCase().slice(0, 300))
    if (diJalur && !ditiru) tambah('merekjalur', tiru(diJalur.merek))
    if (!PENDEK.has(domain) && !OBROLAN.has(domain)) tambah('asing', { apa: domain })
  } else if (numpang) {
    // Pemilik layanannya memang resmi, tetapi pembuat halamannya bisa siapa saja
    const diJalur = cariMerek(semua.toLowerCase().slice(0, 300))
    if (diJalur && diJalur.merek !== pemilik) tambah('merekjalur', tiru(diJalur.merek))
  }

  let aman = 1
  for (const x of tanda) aman *= 1 - x.bobot / 100
  let skor = Math.min(99, tanda.length ? Math.round((1 - aman) * 100) : 0)
  // Kalau alamatnya meneruskan ke tempat lain, yang dinilai adalah yang lebih berbahaya di antara keduanya.
  if (tujuan?.jenis === 'tautan') { skor = Math.max(skor, tujuan.skor); ditiru ??= tujuan.ditiru }
  tanda.sort((a, b) => b.bobot - a.bobot)
  const vonis: Vonis = skor >= 60 ? 'bahaya' : (pemilik || pemerintah) && !tanda.some((x) => BERAT.has(x.id)) ? 'resmi' : 'hati'
  return { jenis: 'tautan', skor, vonis, resmi: pemilik?.nama, pemerintah, ditiru, tujuan: kedua, pendek: PENDEK.has(domain), domain, bagian, tanda }
}

const URUT: Record<Vonis, number> = { resmi: 0, hati: 1, bahaya: 2 }
/** Kalau yang ditempel berisi beberapa tautan, yang ditampilkan adalah yang paling berisiko, supaya tautan resmi di depan tidak menutupi yang palsu di belakangnya. */
export function periksaTempelan(teks: string): { hasil: HasilTautan; alamat: string; jumlah: number } {
  const semua = teks.trim().split(/\s+/).slice(0, 400).filter((x) => /[.:]/.test(x)).map((x) => ({ alamat: x, hasil: periksaTautan(x) })).filter((x) => x.hasil.jenis === 'tautan').slice(0, 40)
  if (semua.length < 2) return { hasil: periksaTautan(teks), alamat: teks, jumlah: semua.length }
  const nilai = (h: HasilTautan) => (h.jenis === 'tautan' ? URUT[h.vonis] * 1000 + h.skor : -1)
  const pilih = semua.reduce((a, x) => (nilai(x.hasil) > nilai(a.hasil) ? x : a))
  return { ...pilih, jumlah: semua.length }
}

/** Halaman pratinjau yang disediakan layanan pemendeknya sendiri. Hanya ditulis sebagai teks untuk diketik pengguna, tidak pernah dibuka oleh aplikasi. */
export function pratinjauPendek(domain: string, jalur: string): string | undefined {
  const kode = jalur.replace(/\/+$/, '')
  if (!/^\/[\w-]+$/.test(kode)) return
  return domain === 'bit.ly' ? `bit.ly${kode}+` : domain === 'tinyurl.com' ? `preview.tinyurl.com${kode}` : domain === 'is.gd' ? `is.gd${kode}-` : undefined
}

/** Nama merek yang tertulis di alamat, tetapi domain resminya belum bisa kami periksa. Hanya untuk keterangan di layar, tidak mengubah skor atau vonis. */
export function merekTanpaPembanding(h: HasilTautan): string | undefined {
  if (h.jenis !== 'tautan' || h.vonis === 'resmi' || h.ditiru) return
  const rapikan = (t: string) => kerangka(t.toLowerCase()), sama = (t: string) => angkaJadiHuruf(t).replace(/[1i|]/g, 'l')
  const kata = (t: string) => rapikan(t).split(/[^\p{L}\p{N}]+/u).filter(Boolean)
  const situs = h.bagian.filter((x) => x.jenis === 'sub').map((x) => x.teks).join('') + h.domain
  const inang = kata(situs), semua = [...inang, ...kata(buka(h.bagian.filter((x) => x.jenis === 'jalur' || x.jenis === 'parameter').map((x) => x.teks).join(' ')).slice(0, 2000))]
  const label = kata(h.domain)[0], berumpan = inang.some((k) => UMPAN.includes(k))
  return BELUM_DIPERIKSA.find((m) => m.kunci.some((k) => (m.samar ? label === k || (berumpan && inang.includes(k)) : semua.some((w) => sama(w).includes(sama(k))))))?.nama
}

/**
 * Pemeriksa pesan. Seluruhnya berjalan di perangkat: hanya fungsi murni,
 * tanpa jaringan dan tanpa penyimpanan.
 */
import { BANTAHAN_INGGRIS, LARANGAN_INGGRIS, POLA_INGGRIS } from './polaInggris.ts'

export interface Aturan {
  id: string
  judul: string
  kenapa: string
  bobot: number
  pola: RegExp[]
  /** Buang kecocokan yang sebenarnya peringatan, misalnya "jangan berikan OTP". */
  tolakLarangan?: boolean
}
export interface Temuan { aturan: Aturan; nomor: number; potongan: string[] }
export interface Potong { teks: string; nomor?: number }
export type Tingkat = 'rendah' | 'sedang' | 'tinggi'
export interface Hasil { skor: number; tingkat: Tingkat; temuan: Temuan[]; potong: Potong[]; peluang?: number }

const RAHASIA = String.raw`(?:otp|pin|cvv|cvc|password|kata sandi|kode verifikasi|kode masuk|kode rahasia|m-?pin)`
const MINTA = String.raw`(?:kirim(?:kan)?|berikan|kasih|sebut(?:kan)?|balas|infokan|informasikan|masukkan|konfirmasi(?:kan)?|bagikan|ketik|isi(?:kan)?)`

export const ATURAN: Aturan[] = [
  { id: 'rahasia', bobot: 62, tolakLarangan: true, judul: 'Meminta kode rahasia',
    kenapa: 'OTP, PIN, dan kata sandi adalah kunci akunmu. Petugas resmi tidak memintanya lewat pesan.',
    pola: [
      new RegExp(String.raw`\b${MINTA}\b[^.!?\n]{0,45}\b${RAHASIA}\b`, 'gi'),
      new RegExp(String.raw`\b${RAHASIA}\b[^.!?\n]{0,30}\b${MINTA}\b`, 'gi'),
    ] },
  { id: 'apk', bobot: 62, judul: 'Berkas aplikasi (.apk)',
    kenapa: 'APK adalah aplikasi yang bisa mengintip ponselmu. Undangan, resi, dan tagihan tidak berbentuk APK.',
    pola: [/[^\s]*\.apk\b/gi] },
  { id: 'untung', bobot: 34, judul: 'Janji untung pasti',
    kenapa: 'Tidak ada investasi tanpa risiko. Janji pasti untung adalah ciri investasi bodong.',
    pola: [/\b(?:di)?jamin(?:an)?\s+(?:untung|profit|cair|kembali|aman)\b/gi, /\bdijamin\b/gi, /\bpasti\s+(?:untung|profit|cuan|kembali|cair|menang)\b/gi, /\btanpa ri[sz]iko\b/gi, /\b(?:profit|untung|cuan|keuntungan)\s+(?:sampai\s+|hingga\s+)?\d+\s?(?:%|persen|x|kali)/gi, /\b\d+\s?(?:%|persen)\s+(?:per|\/|se)\s?(?:hari|minggu|bulan)/gi, /\btitip dana\b/gi] },
  { id: 'hadiah', bobot: 32, judul: 'Hadiah mendadak',
    kenapa: 'Kamu tidak bisa memenangkan undian yang tidak pernah kamu ikuti.',
    pola: [/\bselamat\b[^.\n]{0,60}\b(?:menang|pemenang|terpilih|mendapat(?:kan)?|memenangkan)\b/gi, /\b(?:pemenang|undian|giveaway|memenangkan)\b/gi, /\b(?:klaim|ambil)\s+(?:hadiah|bonus|saldo)\b/gi] },
  { id: 'dimuka', bobot: 34, judul: 'Bayar dulu di depan',
    kenapa: 'Hadiah, pinjaman, dan pekerjaan yang benar tidak meminta setoran lebih dulu.',
    pola: [/\bbiaya\s+(?:admin(?:istrasi)?|pendaftaran|pencairan|penarikan|registrasi|gudang|asuransi|balik nama|verifikasi)\b/gi, /\bpajak\s+(?:pemenang|hadiah|undian)\b/gi, /\bdeposit\b/gi, /\bongkir\s+(?:kurang|belum)\b/gi, /\bkekurangan ongkir\b/gi] },
  { id: 'data', bobot: 32, tolakLarangan: true, judul: 'Meminta data pribadi',
    kenapa: 'Foto KTP dan nomor kartu bisa dipakai untuk meminjam atau menipu atas namamu.',
    pola: [/\b(?:kirim(?:kan)?|unggah|upload|lampirkan|isi(?:kan)?|foto|masukkan)\b[^.!?\n]{0,30}\b(?:ktp|kartu keluarga|nik|swafoto|selfie|nomor kartu|no\.? kartu|buku tabungan)\b/gi, /\bcukup ktp\b/gi] },
  { id: 'izin', bobot: 28, judul: 'Menyuruh memasang atau mengizinkan sesuatu',
    kenapa: 'Izin yang kamu berikan bisa membuka SMS, kontak, dan foto kepada orang asing.',
    pola: [/\b(?:pilih\s+)?izinkan\b[^.!?\n]{0,35}/gi, /\b(?:pasang|instal|install|unduh|download)\s+(?:aplikasi|apk)\w*/gi] },
  { id: 'uang', bobot: 24, judul: 'Meminta kiriman uang atau pulsa',
    kenapa: 'Pastikan dulu orangnya lewat telepon, dan cocokkan nama pemilik rekening.',
    pola: [/\b(?:tolong|mohon|harap|silakan|segera|bisa)\b[^.!?\n]{0,25}\b(?:transfer|bayar|kirim uang|kirim dana|belikan|isikan?)\b/gi, /\b(?:belikan|kirim(?:kan)?|isi(?:kan)?)\s+(?:aku\s+|saya\s+|mama\s+|papa\s+)?pulsa\b/gi, /\b(?:pinjam|minjam|pinjem)\s+(?:uang|duit|dulu)\b/gi, /\btransfer\s+(?:dulu|sekarang|ke)\b/gi, /\bkembalikan\b[^.!?\n]{0,30}\brekening\b/gi] },
  { id: 'pinjol', bobot: 28, judul: 'Tawaran pinjaman kilat',
    kenapa: 'Pemberi pinjaman berizin tidak menawarkan lewat pesan pribadi. Tanyakan izinnya ke Kontak OJK 157.',
    pola: [/\b(?:pinjaman|pinjol)\b[^.!?\n]{0,30}\b(?:cair|online|kilat|cepat|tanpa)\b/gi, /\bcair\s+(?:dalam\s+)?\d+\s?(?:menit|jam)\b/gi, /\btanpa\s+(?:bi checking|slik|jaminan|survei|cek)\b/gi, /\bbutuh dana\b/gi] },
  { id: 'loker', bobot: 28, judul: 'Tawaran kerja terlalu mudah',
    kenapa: 'Upah tinggi untuk tugas sepele biasanya umpan sebelum kamu diminta menyetor uang.',
    pola: [/\btanpa (?:wawancara|interview|pengalaman)\b/gi, /\b(?:gaji|komisi|upah|penghasilan|bayaran)\b[^.!?\n]{0,30}\b(?:per|\/|se)\s?(?:hari|jam|tugas)\b/gi, /\bkerja\s+(?:paruh waktu|sampingan|santai|dari rumah)\b/gi, /\b(?:like|suka|ulasan)\s+(?:dan|&)\s+(?:subscribe|ulasan|follow|suka)\b/gi] },
  { id: 'ancaman', bobot: 24, judul: 'Ancaman',
    kenapa: 'Rasa takut dipakai supaya kamu menurut tanpa bertanya.',
    pola: [/\b(?:akan\s+|segera\s+)?(?:di\s?blokir|di\s?bekukan|di\s?nonaktifkan|terblokir|di\s?tangguhkan|di\s?sita|di\s?denda|di\s?sebar(?:kan)?)\b/gi, /\b(?:hangus|paket dikembalikan|proses hukum|surat penangkapan|dipolisikan)\b/gi] },
  { id: 'desak', bobot: 16, judul: 'Mendesak waktu',
    kenapa: 'Batas waktu membuatmu bertindak sebelum sempat memeriksa.',
    pola: [/\b(?:sekarang juga|secepatnya|hari ini juga|malam ini juga|batas waktu|segera)\b/gi, /\b(?:sebelum|paling lambat)\s+(?:pukul|jam)\s+\d{1,2}(?:[.:]\d{2})?/gi, /\b(?:dalam|waktu anda)\s+\d+\s?(?:menit|jam)\b/gi, /\b(?:slot|kuota)\s+(?:tinggal|terbatas|sisa)\b(?:\s+\d+)?/gi] },
  { id: 'bungkam', bobot: 28, judul: 'Melarangmu bertanya',
    kenapa: 'Orang jujur tidak keberatan kalau kamu menelepon atau bercerita kepada keluarga.',
    pola: [/\bjangan\s+(?:di\s?)?(?:telepon|telp|telfon|bilang|cerita(?:kan)?|beri\s?tahu|kasih tahu)\b/gi, /\brahasiakan\b/gi] },
  { id: 'nomorbaru', bobot: 26, judul: 'Mengaku kenalan dengan nomor baru',
    kenapa: 'Hubungi nomor lamanya dulu sebelum percaya.',
    pola: [/\b(?:ini\s+)?(?:nomor|no|nomer)\s+(?:hp\s+|wa\s+)?baru\b/gi, /\bganti\s+(?:nomor|no|nomer)\b/gi, /\bini (?:mama|papa|ibu|bapak|ayah|bunda|kakak|adik)\b[^.!?\n]{0,30}\b(?:nomor|hp|pulsa)\b/gi] },
  { id: 'gantibayar', bobot: 30, judul: 'Tujuan pembayaran diganti',
    kenapa: 'Pastikan pergantian QRIS atau rekening langsung ke orangnya, bukan ke nomor yang mengabari.',
    pola: [/\b(?:qris|rekening|no\.? rek|norek)\b[^.!?\n]{0,25}\b(?:ganti|diganti|berubah|baru)\b/gi, /\bganti\s+(?:qris|rekening)\b/gi] },
  { id: 'bedanama', bobot: 26, judul: 'Nama penerima berbeda',
    kenapa: 'Kalau nama penerima tidak cocok, uangmu masuk ke orang yang salah.',
    pola: [/\bnama\s+(?:penerima|rekening)\w*\b[^.!?\n]{0,20}\b(?:beda|berbeda|lain)\b/gi, /\brekening\s+(?:adik|kakak|teman|istri|suami|bendahara|admin)\b/gi] },
]

const TAUTAN_ANEH: Aturan = { id: 'tautan-aneh', bobot: 36, pola: [], judul: 'Tautan mencurigakan',
  kenapa: 'Alamatnya dipendekkan atau memakai akhiran yang murah didaftarkan, sehingga tujuan aslinya tidak jelas.' }
const TAUTAN: Aturan = { id: 'tautan', bobot: 12, pola: [], judul: 'Ada tautan',
  kenapa: 'Jangan mengetuknya dulu. Ketik sendiri alamat resminya atau buka lewat aplikasi.' }
const NOMOR: Aturan = { id: 'nomor', bobot: 6, pola: [], judul: 'Ada nomor telepon atau rekening',
  kenapa: 'Periksa rekening di cekrekening.id, dan laporkan nomor telepon penipu di aduannomor.id.' }

const RE_TAUTAN = /(?:https?:\/\/[^\s]+|\b(?:[a-z0-9-]+\.)+(?:com|co|id|net|org|info|biz|me|io|ly|app|dev|link|xyz|top|site|online|click|live|shop|store|vip|icu|cfd|sbs|buzz|fun|cc|tk|ml|ga|cf|gq|web|contoh)\b(?:\/[^\s]*)?)/gi
const PEMENDEK = /^(?:bit\.ly|s\.id|tinyurl\.com|cutt\.ly|t\.co|rebrand\.ly|is\.gd|linktr\.ee|shorturl\.at)$/
const AKHIRAN_ANEH = /\.(?:xyz|top|site|online|click|live|shop|vip|icu|cfd|sbs|buzz|fun|cc|tk|ml|ga|cf|gq|link|contoh)$/
const RESMI = /(?:^|\.)(?:go\.id|cekrekening\.id|aduannomor\.id)$/
const RE_NOMOR = /(?:\+62|\b0)[\s-]?8[\dx]{1,3}[\s-]?[\dx]{3,4}[\s-]?[\dx]{3,5}\b|\b(?:rekening|rek|norek|bank\s+\w+)\b[^\d\n]{0,12}\d[\d-]{7,17}\b/gi
const LARANGAN = /\b(?:jangan|jgn|tidak|tak|dilarang|tanpa|bukan)\b(?:\s+\w+){0,2}\s*$/i

function inang(tautan: string) {
  return tautan.replace(/^https?:\/\//i, '').split(/[/?#]/)[0].split('@').pop()!.split(':')[0].toLowerCase().replace(/[.,)]+$/, '')
}

interface Rentang { mulai: number; akhir: number; aturan: Aturan }

/**
 * Suara model dalam skor akhir. Mulai 50% model cukup untuk memberi peringatan "perlu dicurigai",
 * dan mulai 90% cukup untuk "risiko tinggi". Model tidak pernah mengurangi tanda bahaya yang ditemukan.
 */
export const suaraModel = (peluang: number) => (peluang < 0.5 ? 0 : 0.3 + (peluang - 0.5) * 0.75)

/** Bahasa pesan yang diperiksa. 'lain': tidak diberi skor, tetapi tanda bahayanya tetap dicari dengan semua pola. */
export type BahasaPesan = 'id' | 'en' | 'lain'
const NETRAL = new Set(['apk'])
const polaUntuk = (a: Aturan, b: BahasaPesan) => (b === 'id' ? a.pola : [...(b === 'lain' || NETRAL.has(a.id) ? a.pola : []), ...(POLA_INGGRIS[a.id] ?? [])])

export function periksa(teks: string, peluang?: number, bahasa: BahasaPesan = 'id'): Hasil {
  const rentang: Rentang[] = []
  for (const aturan of ATURAN) {
    for (const pola of polaUntuk(aturan, bahasa)) {
      for (const m of teks.matchAll(pola)) {
        // Dalam bahasa Inggris, "don't send money" juga peringatan, bukan permintaan
        if (aturan.tolakLarangan || (bahasa !== 'id' && aturan.id === 'uang')) {
          const depan = teks.slice(Math.max(0, m.index - 32), m.index)
          if (LARANGAN.test(depan) || (bahasa !== 'id' && (LARANGAN_INGGRIS.test(depan) || BANTAHAN_INGGRIS.test(m[0])))) continue
          if (/\b(?:jangan|jgn|dilarang|tidak)\b/i.test(m[0])) continue
        }
        rentang.push({ mulai: m.index, akhir: m.index + m[0].trimEnd().length, aturan })
      }
    }
  }
  for (const m of teks.matchAll(RE_TAUTAN)) {
    const host = inang(m[0])
    if (RESMI.test(host)) continue
    const aneh = PEMENDEK.test(host) || AKHIRAN_ANEH.test(host) || /^\d+(?:\.\d+){3}$/.test(host) || host.includes('xn--') || /^https?:\/\/[^/]*@/i.test(m[0])
    rentang.push({ mulai: m.index, akhir: m.index + m[0].replace(/[.,;:!?)]+$/, '').length, aturan: aneh ? TAUTAN_ANEH : TAUTAN })
  }
  for (const m of teks.matchAll(RE_NOMOR)) rentang.push({ mulai: m.index, akhir: m.index + m[0].length, aturan: NOMOR })

  const kena = [...new Set(rentang.map((r) => r.aturan))]
    .filter((a) => !(a.id === 'tautan' && rentang.some((r) => r.aturan.id === 'tautan-aneh')))
    .sort((a, b) => b.bobot - a.bobot)

  // Tiap tanda menambah sisa ruang menuju 100, jadi banyak tanda kecil pun menumpuk.
  let aman = 1
  for (const a of kena) aman *= 1 - a.bobot / 100
  if (peluang !== undefined) aman *= 1 - suaraModel(peluang)
  const skor = Math.min(99, Math.round((1 - aman) * 100))
  const tingkat: Tingkat = skor >= 60 ? 'tinggi' : skor >= 30 ? 'sedang' : 'rendah'

  // Sorotan yang bertumpuk dimenangkan oleh tanda yang lebih berat.
  const pemilik = new Array<number>(teks.length).fill(0)
  for (const r of [...rentang].sort((a, b) => a.aturan.bobot - b.aturan.bobot)) {
    const n = kena.indexOf(r.aturan) + 1
    if (n) pemilik.fill(n, r.mulai, r.akhir)
  }
  const potong: Potong[] = []
  for (let i = 0; i < teks.length;) {
    let j = i + 1
    while (j < teks.length && pemilik[j] === pemilik[i]) j++
    potong.push({ teks: teks.slice(i, j), nomor: pemilik[i] || undefined })
    i = j
  }
  const temuan = kena.map((aturan, i) => ({
    aturan, nomor: i + 1,
    potongan: [...new Set(rentang.filter((r) => r.aturan === aturan).map((r) => teks.slice(r.mulai, r.akhir)))],
  }))
  return { skor, tingkat, temuan, potong, peluang }
}

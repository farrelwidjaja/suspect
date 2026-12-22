import type { Bahasa } from '../lib/bahasa.ts'

interface Tip { judul: string; isi: string }
export const TIPS: Record<Bahasa, Tip[]> = {
  id: [
    { judul: 'Berhenti sebentar', isi: 'Pesan yang membuat panik atau terlalu gembira perlu dibaca dua kali. Penipu butuh kamu terburu-buru.' },
    { judul: 'Kode OTP dan PIN hanya untukmu', isi: 'Jangan berikan kepada siapa pun, termasuk yang mengaku petugas bank.' },
    { judul: 'Jangan pasang aplikasi dari chat', isi: 'Undangan, resi, atau tagihan tidak pernah berbentuk berkas .apk.' },
    { judul: 'Hubungi lewat jalur yang kamu tahu', isi: 'Pakai nomor di balik kartu ATM, aplikasi resmi, atau nomor lama yang tersimpan.' },
    { judul: 'Baca nama penerima', isi: 'Sebelum menekan bayar, cocokkan namanya. Kalau berbeda, batalkan.' },
    { judul: 'Jangan bayar untuk menerima uang', isi: 'Hadiah, pinjaman, dan pekerjaan yang benar tidak meminta setoran di depan.' },
  ],
  en: [
    { judul: 'Pause for a moment', isi: 'Read any message that makes you panic or feel overjoyed twice. Scammers need you to rush.' },
    { judul: 'Codes and PINs are yours alone', isi: 'Never give them to anyone, including someone who claims to work for your bank.' },
    { judul: 'Never install an app from a chat', isi: 'An invitation, a receipt or a bill is never an .apk file.' },
    { judul: 'Use a channel you already know', isi: 'Call the number on your bank card, open the official app, or use the number you saved before.' },
    { judul: 'Read the recipient’s name', isi: 'Check the name before you press Pay. If it is different, cancel.' },
    { judul: 'Never pay to receive money', isi: 'Genuine prizes, loans and jobs do not ask for money up front.' },
  ],
}

interface Kanal { alamat: string; url: string; darurat: boolean; id: { kapan: string; nama: string; isi: string }; en: { kapan: string; nama: string; isi: string } }
export const KANAL: Kanal[] = [
  { alamat: 'iasc.ojk.go.id', url: 'https://iasc.ojk.go.id', darurat: true,
    id: { kapan: 'Uangmu sudah terkirim', nama: 'Indonesia Anti-Scam Centre', isi: 'Lapor secepatnya supaya rekening tujuan bisa segera ditindaklanjuti. Siapkan bukti transfer dan tangkapan layar percakapan.' },
    en: { kapan: 'You have already sent money', nama: 'Indonesia Anti-Scam Centre', isi: 'Report as soon as you can, so the receiving account can be dealt with quickly. Have your proof of transfer and chat screenshots ready.' } },
  { alamat: '157', url: 'tel:157', darurat: true,
    id: { kapan: 'Uangmu sudah terkirim dan kamu mau menelepon', nama: 'Kontak OJK', isi: 'Telepon 157 kalau kamu lebih nyaman berbicara langsung.' },
    en: { kapan: 'You have already sent money and want to call', nama: 'Kontak OJK', isi: 'Call 157, the line of Indonesia’s financial regulator, if you would rather talk to someone.' } },
  { alamat: 'cekrekening.id', url: 'https://cekrekening.id', darurat: false,
    id: { kapan: 'Kamu punya nomor rekening penipu', nama: 'Cek Rekening', isi: 'Periksa rekening sebelum mentransfer, dan laporkan rekening yang dipakai menipu.' },
    en: { kapan: 'You have the scammer’s bank account number', nama: 'Cek Rekening', isi: 'Look up an account before you transfer, and report accounts used for scams.' } },
  { alamat: 'aduannomor.id', url: 'https://aduannomor.id', darurat: false,
    id: { kapan: 'Kamu punya nomor telepon penipu', nama: 'Aduan Nomor', isi: 'Laporkan nomor yang mengirim pesan atau menelepon untuk menipu.' },
    en: { kapan: 'You have the scammer’s phone number', nama: 'Aduan Nomor', isi: 'Report a number that sent a scam message or made a scam call.' } },
]

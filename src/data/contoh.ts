import type { Bahasa } from '../lib/bahasa.ts'

/** Contoh untuk layar periksa, tiga untuk tiap bahasa. Isinya sejajar: penipuan yang jelas, yang halus, dan pesan asli. */
export const CONTOH: Record<Bahasa, { nama: Record<Bahasa, string>; teks: string; arti: string }[]> = { id: [
  { nama: { id: 'Penipuan jelas', en: 'An obvious scam' },
    teks: 'Pelanggan Yth, rekening Anda akan diblokir hari ini. Segera kirim kode OTP yang masuk ke nomor ini atau isi data di bank-arunika.contoh/verifikasi sebelum pukul 15.00.',
    arti: 'Dear customer, your account will be blocked today. Immediately send the one-time code you received to this number, or fill in your details at bank-arunika.contoh/verifikasi before 3 pm.' },
  { nama: { id: 'Penipuan halus', en: 'A subtle scam' },
    teks: 'Halo kak, saya dari agensi hotel. Cukup bantu naikkan rating, sehari bisa dapat setengah juta. Nanti saya pandu sampai cair, japri saja kalau berminat ya.',
    arti: 'Hi, I am from a hotel agency. Just help us raise our rating and you can earn half a million a day. I will guide you until you are paid. Message me privately if you are interested.' },
  { nama: { id: 'Pesan asli', en: 'A genuine message' },
    teks: 'Kode OTP Anda 482913. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku petugas bank.',
    arti: 'Your one-time code is 482913. Do not give this code to anyone, including people who claim to work for the bank.' },
], en: [
  { nama: { id: 'Penipuan jelas', en: 'An obvious scam' },
    teks: 'Dear customer, your account will be blocked today. Reply with the one-time code we just sent you, or confirm your details at arunika-bank.contoh/verify before 3 pm.',
    arti: 'Pelanggan yang terhormat, rekening Anda akan diblokir hari ini. Balas dengan kode sekali pakai yang baru kami kirim, atau konfirmasi data Anda di arunika-bank.contoh/verify sebelum pukul 15.00.' },
  { nama: { id: 'Penipuan halus', en: 'A subtle scam' },
    teks: 'Hi, I work with a hotel agency. Just help us raise our rating and you can earn 300 dollars a day. I will guide you until you are paid, message me on WhatsApp if you are interested.',
    arti: 'Hai, saya bekerja dengan agensi hotel. Cukup bantu naikkan rating kami dan kamu bisa dapat 300 dolar sehari. Saya pandu sampai kamu dibayar, kirim pesan di WhatsApp kalau berminat.' },
  { nama: { id: 'Pesan asli', en: 'A genuine message' },
    teks: 'Your one-time code is 482913. Do not share it with anyone, including people who say they work for the bank.',
    arti: 'Kode sekali pakai Anda 482913. Jangan bagikan kepada siapa pun, termasuk orang yang mengaku bekerja di bank.' },
] }

/** Arti kata yang sering muncul sebagai alasan model, hanya dipakai di versi Inggris. */
export const GLOS: Record<string, string> = {
  bantu: 'help', berminat: 'interested', agensi: 'agency', rating: 'rating', cair: 'paid out', setengah: 'half', sehari: 'a day', pandu: 'guide', japri: 'private message', naikkan: 'raise', cukup: 'just', halo: 'hello', hotel: 'hotel', sampai: 'until', kalau: 'if', dapat: 'get', juta: 'million',
  rekening: 'account', diblokir: 'blocked', segera: 'immediately', kirim: 'send', kode: 'code', nomor: 'number', data: 'data', verifikasi: 'verification', pelanggan: 'customer', hari: 'day', masuk: 'received', sebelum: 'before', pukul: 'o’clock', isi: 'fill in',
  jangan: 'do not', berikan: 'give', kepada: 'to', siapa: 'whom', termasuk: 'including', mengaku: 'claiming', petugas: 'officer', bank: 'bank',
  hadiah: 'prize', pemenang: 'winner', selamat: 'congratulations', pulsa: 'phone credit', transfer: 'transfer', uang: 'money', pinjaman: 'loan', undangan: 'invitation', paket: 'parcel', gratis: 'free', klik: 'tap', hubungi: 'contact', biaya: 'fee', admin: 'admin', tolong: 'please', bayar: 'pay', dana: 'funds', untung: 'profit', undian: 'lottery', aplikasi: 'app',
}

/** Contoh tautan: dua situs sungguhan, sisanya fiktif. Akhiran .contoh tidak bisa didaftarkan, dan tautan pemendek serta alamat gratisannya sengaja tidak menunjuk ke mana pun. */
export const CONTOH_TAUTAN = ['https://www.bca.co.id/id/individu', 'https://bca.co.id.verifikasi-akun.contoh/login?ref=sms', 'https://bit.ly/contoh-tautan-pendek-suspect', 'https://contoh-suspect-verify-account.web.app/login', 'https://kurir-arunika.contoh/Foto_Paket.jpg.apk', 'https://www.ui.ac.id/']

import type { Bahasa } from '../lib/bahasa.ts'

/** Contoh untuk layar periksa. Pesannya selalu bahasa Indonesia karena itulah yang dimengerti model. */
export const CONTOH: { nama: Record<Bahasa, string>; teks: string; arti: string }[] = [
  { nama: { id: 'Contoh penipuan', en: 'An obvious scam' },
    teks: 'Pelanggan Yth, rekening Anda akan diblokir hari ini. Segera kirim kode OTP yang masuk ke nomor ini atau isi data di bank-arunika.contoh/verifikasi sebelum pukul 15.00.',
    arti: 'Dear customer, your account will be blocked today. Immediately send the one-time code you received to this number, or fill in your details at bank-arunika.contoh/verifikasi before 3 pm.' },
  { nama: { id: 'Contoh yang halus', en: 'A subtle scam' },
    teks: 'Halo kak, saya dari agensi hotel. Cukup bantu naikkan rating, sehari bisa dapat setengah juta. Nanti saya pandu sampai cair, japri saja kalau berminat ya.',
    arti: 'Hi, I am from a hotel agency. Just help us raise our rating and you can earn half a million a day. I will guide you until you are paid. Message me privately if you are interested.' },
  { nama: { id: 'Contoh pesan wajar', en: 'A genuine message' },
    teks: 'Kode OTP Anda 482913. Jangan berikan kode ini kepada siapa pun, termasuk yang mengaku petugas bank.',
    arti: 'Your one-time code is 482913. Do not give this code to anyone, including people who claim to work for the bank.' },
]

/** Arti kata yang sering muncul sebagai alasan model, hanya dipakai di versi Inggris. */
export const GLOS: Record<string, string> = {
  bantu: 'help', berminat: 'interested', agensi: 'agency', rating: 'rating', cair: 'paid out', setengah: 'half', sehari: 'a day', pandu: 'guide', japri: 'private message', naikkan: 'raise', cukup: 'just', halo: 'hello', hotel: 'hotel', sampai: 'until', kalau: 'if', dapat: 'get', juta: 'million',
  rekening: 'account', diblokir: 'blocked', segera: 'immediately', kirim: 'send', kode: 'code', nomor: 'number', data: 'data', verifikasi: 'verification', pelanggan: 'customer', hari: 'day', masuk: 'received', sebelum: 'before', pukul: 'o’clock', isi: 'fill in',
  jangan: 'do not', berikan: 'give', kepada: 'to', siapa: 'whom', termasuk: 'including', mengaku: 'claiming', petugas: 'officer', bank: 'bank',
  hadiah: 'prize', pemenang: 'winner', selamat: 'congratulations', pulsa: 'phone credit', transfer: 'transfer', uang: 'money', pinjaman: 'loan', undangan: 'invitation', paket: 'parcel', gratis: 'free', klik: 'tap', hubungi: 'contact', biaya: 'fee', admin: 'admin', tolong: 'please', bayar: 'pay', dana: 'funds', untung: 'profit', undian: 'lottery', aplikasi: 'app',
}

/** Contoh tautan: satu domain resmi, sisanya fiktif. Akhiran .contoh tidak bisa didaftarkan, dan tautan pemendeknya sengaja tidak menunjuk ke mana pun. */
export const CONTOH_TAUTAN = ['https://www.bca.co.id/id/individu', 'https://bca.co.id.verifikasi-akun.contoh/login', 'https://s.id/contoh-tautan-pendek-suspect']

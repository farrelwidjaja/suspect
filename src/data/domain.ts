/**
 * Domain resmi yang diperiksa satu per satu pada 23 Desember 2026 dengan membuka situsnya dan membaca identitas halamannya.
 * Rincian dan sumbernya ada di docs/domain-resmi.md. Merek yang tidak bisa dipastikan sengaja tidak dimasukkan.
 * samar: nama merek yang juga kata biasa, jadi baru dihitung kalau ditemani kata umpan atau berdiri sendiri.
 */
export interface Merek { nama: string; kunci: string[]; domain: string[]; samar?: boolean }

export const MEREK: Merek[] = [
  // Bank
  { nama: 'BCA', kunci: ['bca', 'klikbca'], domain: ['bca.co.id', 'klikbca.com'] },
  { nama: 'Bank Mandiri', kunci: ['bankmandiri', 'mandiri', 'livin'], domain: ['bankmandiri.co.id'], samar: true },
  { nama: 'BRI', kunci: ['bri', 'brimo', 'bankbri'], domain: ['bri.co.id'] },
  { nama: 'BNI', kunci: ['bni'], domain: ['bni.co.id'] },
  { nama: 'BTN', kunci: ['btn'], domain: ['btn.co.id'] },
  { nama: 'BSI', kunci: ['bsi', 'bankbsi'], domain: ['bankbsi.co.id'] },
  { nama: 'CIMB Niaga', kunci: ['cimb', 'cimbniaga'], domain: ['cimbniaga.co.id'] },
  { nama: 'Danamon', kunci: ['danamon'], domain: ['danamon.co.id'] },
  { nama: 'OCBC', kunci: ['ocbc'], domain: ['ocbc.id'] },
  { nama: 'Bank Jago', kunci: ['jago', 'bankjago'], domain: ['jago.com'], samar: true },
  { nama: 'SeaBank', kunci: ['seabank'], domain: ['seabank.co.id'] },
  // Dompet digital dan transportasi
  { nama: 'GoPay', kunci: ['gopay'], domain: ['gopay.co.id'] },
  { nama: 'Gojek', kunci: ['gojek'], domain: ['gojek.com'] },
  { nama: 'OVO', kunci: ['ovo'], domain: ['ovo.id'] },
  { nama: 'DANA', kunci: ['dana', 'danakaget'], domain: ['dana.id'], samar: true },
  { nama: 'LinkAja', kunci: ['linkaja'], domain: ['linkaja.id'] },
  { nama: 'ShopeePay', kunci: ['shopeepay'], domain: ['shopeepay.co.id'] },
  // Belanja
  { nama: 'Shopee', kunci: ['shopee'], domain: ['shopee.co.id'] },
  { nama: 'Tokopedia', kunci: ['tokopedia'], domain: ['tokopedia.com'] },
  { nama: 'Lazada', kunci: ['lazada'], domain: ['lazada.co.id'] },
  { nama: 'Blibli', kunci: ['blibli'], domain: ['blibli.com'] },
  { nama: 'tiket.com', kunci: ['tiket'], domain: ['tiket.com'], samar: true },
  { nama: 'OLX', kunci: ['olx'], domain: ['olx.co.id'] },
  // Kurir
  { nama: 'JNE', kunci: ['jne'], domain: ['jne.co.id'] },
  { nama: 'J&T Express', kunci: ['jnt', 'jntexpress'], domain: ['jet.co.id'] },
  { nama: 'SiCepat', kunci: ['sicepat'], domain: ['sicepat.com'] },
  { nama: 'Anteraja', kunci: ['anteraja'], domain: ['anteraja.id'] },
  { nama: 'TIKI', kunci: ['tiki'], domain: ['tiki.id'] },
  { nama: 'Lion Parcel', kunci: ['lionparcel'], domain: ['lionparcel.com'] },
  // Kerja lepas
  { nama: 'Fiverr', kunci: ['fiverr'], domain: ['fiverr.com'] },
  { nama: 'Freelancer', kunci: ['freelancer'], domain: ['freelancer.com'], samar: true },
  { nama: 'Sribu', kunci: ['sribu'], domain: ['sribu.com'], samar: true },
  { nama: 'Fastwork', kunci: ['fastwork'], domain: ['fastwork.id'] },
  // Layanan umum dan pemerintah
  { nama: 'Telkomsel', kunci: ['telkomsel'], domain: ['telkomsel.com'] },
  { nama: 'PLN', kunci: ['pln'], domain: ['pln.co.id'] },
  { nama: 'BPJS Kesehatan', kunci: ['bpjs', 'bpjskesehatan'], domain: ['bpjs-kesehatan.go.id'] },
  { nama: 'Direktorat Jenderal Pajak', kunci: ['pajak', 'djp'], domain: ['pajak.go.id'], samar: true },
  { nama: 'OJK', kunci: ['ojk'], domain: ['ojk.go.id'] },
  { nama: 'Komdigi', kunci: ['komdigi'], domain: ['komdigi.go.id'] },
  { nama: 'Cek Rekening', kunci: ['cekrekening'], domain: ['cekrekening.id'] },
  { nama: 'Aduan Nomor', kunci: ['aduannomor'], domain: ['aduannomor.id'] },
  // Global
  { nama: 'Google', kunci: ['google', 'gmail'], domain: ['google.com'] },
  { nama: 'WhatsApp', kunci: ['whatsapp'], domain: ['whatsapp.com'] },
  { nama: 'Facebook', kunci: ['facebook'], domain: ['facebook.com'] },
  { nama: 'Instagram', kunci: ['instagram'], domain: ['instagram.com'] },
  { nama: 'Telegram', kunci: ['telegram'], domain: ['telegram.org'] },
  { nama: 'TikTok', kunci: ['tiktok'], domain: ['tiktok.com'] },
  { nama: 'Netflix', kunci: ['netflix'], domain: ['netflix.com'] },
  { nama: 'Apple', kunci: ['apple', 'icloud'], domain: ['apple.com'], samar: true },
  { nama: 'Microsoft', kunci: ['microsoft'], domain: ['microsoft.com'] },
  { nama: 'Spotify', kunci: ['spotify'], domain: ['spotify.com'] },
]

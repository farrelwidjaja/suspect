/**
 * Set uji pemeriksa tautan. Ditulis dan di-commit SEBELUM pemeriksanya dibuat, lalu tidak diubah setelah hasilnya dilihat.
 * Semua tautan tiruan fiktif. Kebanyakan memakai akhiran .contoh yang tidak bisa didaftarkan, atau alamat IP khusus dokumentasi (RFC 5737).
 * Yang butuh akhiran sungguhan ditulis dengan [.] supaya tidak bisa diklik, dan namanya memuat "fiktifsuspect".
 */
export type Uji = [tautan: string, pola: string]

/** Domain di daftar resmi. Harapan: skor rendah. */
export const RESMI: Uji[] = [
  ['https://www.bca.co.id/id/individu', 'bank'], ['https://www.klikbca.com/', 'bank'], ['https://www.bankmandiri.co.id/', 'bank'], ['https://www.bri.co.id/web/guest', 'bank'],
  ['https://www.bni.co.id/id-id/beranda', 'bank'], ['https://www.btn.co.id/id', 'bank'], ['https://www.bankbsi.co.id/', 'bank'], ['https://www.cimbniaga.co.id/id/home/welcome', 'bank'],
  ['https://www.danamon.co.id/', 'bank'], ['https://www.ocbc.id/id', 'bank'], ['https://www.jago.com/', 'bank'], ['https://www.seabank.co.id/', 'bank'],
  ['https://gopay.co.id/', 'e-wallet'], ['https://www.gojek.com/en-id', 'e-wallet'], ['https://www.ovo.id/', 'e-wallet'], ['https://www.dana.id/', 'e-wallet'], ['https://www.linkaja.id/', 'e-wallet'], ['https://www.shopeepay.co.id/', 'e-wallet'],
  ['https://www.tokopedia.com/login', 'marketplace'], ['https://shopee.co.id/buyer/login', 'marketplace'], ['https://www.lazada.co.id/', 'marketplace'], ['https://www.blibli.com/promosi/semua-promo', 'marketplace'], ['https://www.tiket.com/promo', 'marketplace'], ['https://www.olx.co.id/', 'marketplace'],
  ['https://www.jne.co.id/tracking-package', 'kurir'], ['https://www.jet.co.id/track', 'kurir'], ['https://www.sicepat.com/checkAwb', 'kurir'], ['https://anteraja.id/id/', 'kurir'], ['https://www.tiki.id/id/tracking', 'kurir'], ['https://lionparcel.com/track/stt', 'kurir'],
  ['https://www.fiverr.com/login', 'kerja lepas'], ['https://www.freelancer.com/', 'kerja lepas'], ['https://www.sribu.com/en', 'kerja lepas'], ['https://fastwork.id/', 'kerja lepas'],
  ['https://www.telkomsel.com/', 'layanan'], ['https://www.pln.co.id/main', 'layanan'], ['https://www.pajak.go.id/id', 'pemerintah'], ['https://www.bpjs-kesehatan.go.id/', 'pemerintah'], ['https://www.komdigi.go.id/', 'pemerintah'], ['https://iasc.ojk.go.id', 'pemerintah'], ['https://cekrekening.id', 'pemerintah'],
  ['https://accounts.google.com/signin', 'global'], ['https://www.whatsapp.com/download', 'global'], ['https://www.instagram.com/accounts/login/', 'global'], ['https://telegram.org/', 'global'], ['https://www.netflix.com/id/login', 'global'], ['https://support.apple.com/id-id', 'global'], ['https://open.spotify.com/', 'global'],
]

/** Situs sungguhan yang sengaja TIDAK ada di daftar resmi, untuk mengukur salah tuduh. Harapan: tidak sampai risiko tinggi. */
export const DI_LUAR_DAFTAR: Uji[] = [
  ['https://www.kompas.com/tren', 'berita'], ['https://www.detik.com/', 'berita'], ['https://id.wikipedia.org/wiki/Pengelabuan', 'ensiklopedia'], ['https://github.com/farrelwidjaja/suspect', 'global'],
  ['https://www.ui.ac.id/', 'kampus'], ['https://www.traveloka.com/id-id', 'marketplace'], ['https://www.upwork.com/ab/account-security/login', 'kerja lepas'], ['https://www.paypal.com/signin', 'global'],
  ['https://www.permatabank.com/', 'bank'], ['https://www.posindonesia.co.id/id', 'kurir'], ['https://www.amazon.com/', 'global'], ['https://shopee.sg/', 'merek di negara lain'],
  ['https://www.danadesa.id/', 'kata dana'], ['https://suspect-sigma.vercel.app/?lang=en', 'hosting gratis'],
]

/** Tautan tiruan fiktif. Harapan: risiko tinggi. */
export const TIRUAN: Uji[] = [
  // Ejaan mirip
  ['https://tokopedla.contoh/masuk', 'ejaan mirip'], ['https://shoppee.contoh/voucher', 'ejaan mirip'], ['https://www.gopey.contoh', 'ejaan mirip'], ['https://telkomse1.contoh/pulsa', 'ejaan mirip'],
  ['https://lazda.contoh/flash-sale', 'ejaan mirip'], ['https://netfIix.contoh/billing', 'ejaan mirip'], ['https://d4na.contoh/kaget', 'ejaan mirip'], ['https://instagrarn.contoh/verify', 'ejaan mirip'],
  // Tambahan kata
  ['https://promobca.contoh', 'tambahan kata'], ['https://klaimdanakaget.contoh', 'tambahan kata'], ['https://shopeehadiah.contoh', 'tambahan kata'], ['https://layananbri.contoh/tarif', 'tambahan kata'], ['https://gopaybonus.contoh/ambil', 'tambahan kata'],
  // Tanda hubung
  ['https://bca-verifikasi-akun.contoh', 'tanda hubung'], ['https://jne-paket-tertahan.contoh/bayar', 'tanda hubung'], ['https://bri-tarif-baru-2026.contoh', 'tanda hubung'], ['https://pajak-refund-online.contoh/klaim', 'tanda hubung'], ['https://fiverr-order-payment.contoh/checkout', 'tanda hubung'],
  // Subdomain menipu
  ['https://bca.co.id.masuk-aman.contoh/login', 'subdomain menipu'], ['https://www.tokopedia.com.undian77.contoh', 'subdomain menipu'], ['https://dana.id.klaim-saldo.contoh', 'subdomain menipu'], ['https://accounts.google.com.sesi-baru.contoh/signin', 'subdomain menipu'], ['https://ojk.go.id.pengembalian-dana.contoh', 'subdomain menipu'],
  // Pemendek tautan
  ['https://bit[.]ly/fiktifsuspect-klaim-hadiah-shopee', 'pemendek'], ['https://s[.]id/fiktifsuspect-bca-verifikasi', 'pemendek'], ['https://tinyurl[.]com/fiktifsuspect01', 'pemendek'],
  // Akhiran aneh
  ['https://bni-fiktifsuspect[.]xyz/login', 'akhiran aneh'], ['https://undian-fiktifsuspect[.]top/hadiah', 'akhiran aneh'], ['https://ovo-fiktifsuspect[.]click', 'akhiran aneh'], ['https://sicepat-fiktifsuspect[.]icu/resi', 'akhiran aneh'],
  // IP mentah
  ['http://192.0.2.44/bca/login', 'IP mentah'], ['http://203.0.113.9:8080/verifikasi', 'IP mentah'], ['http://198.51.100.23', 'IP mentah'],
  // Kata umpan tanpa nama merek
  ['https://klaim-hadiah-undian.contoh/login', 'kata umpan'], ['https://verifikasi-akun-anda.contoh/otp', 'kata umpan'], ['https://bansos-cair-2026.contoh/daftar', 'kata umpan'],
  // Huruf dari aksara lain dan trik penulisan alamat
  ['https://b\u0441a.contoh/login', 'aksara lain'], ['https://t\u043Ek\u043Epedia.contoh', 'aksara lain'], ['https://www.bca.co.id@masuk-aman.contoh/', 'trik @'], ['https://undangan-rani-bayu.contoh/Undangan.apk', 'berkas apk'],
  // Sengaja sulit: tidak menyebut merek dan tidak memakai kata umpan yang umum
  ['https://toko-murah-sejahtera.contoh/produk', 'sulit'], ['https://lintang-antar.contoh/bayar', 'sulit'], ['https://kerja-santai.contoh', 'sulit'], ['https://sites.google.com/view/fiktifsuspect-layanan-bank', 'sulit'],
]

/** Masukan aneh yang tidak boleh menimbulkan galat. */
export const ANEH: string[] = ['', '   ', 'halo apa kabar', 'https://', 'http:///', '....', '-.-', '@', '://', 'bca', 'www.', 'https://' + 'a'.repeat(5000) + '.contoh', 'https://bca.co.id/' + 'x/'.repeat(4000),
  'HTTPS://WWW.BCA.CO.ID/', 'WwW.ToKoPeDiA.cOm', 'bca.co.id', 'www.dana.id/promo', '\u0000\u0001', '\u{1F600}\u{1F600}', 'https://[::1]/login', 'https://%62%63%61.contoh', 'javascript:alert(1)', 'mailto:halo@bca.co.id', 'https://bca.co.id:99999/', '<script>alert(1)</script>', 'https://xn--', 'https://....contoh..']

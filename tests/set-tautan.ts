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

/* ---------------------------------------------------------------------------------------------------------------------
 * Tambahan fase 6. Ditulis dan di-commit SEBELUM mesinnya diubah. Set di atas sudah pernah dilihat hasilnya,
 * jadi hasil set baru ini dilaporkan terpisah: hanya set inilah yang belum pernah memengaruhi mesin baru.
 * ------------------------------------------------------------------------------------------------------------------- */

/** Domain resmi yang baru masuk daftar. Harapan: resmi. Benar karena disusun dari daftar yang sama, jadi bukan ukuran ketepatan. */
export const RESMI_BARU: Uji[] = [
  ['https://www.maybank.co.id/id/ebanking', 'bank'], ['https://www.jenius.com/', 'bank'], ['https://www.smbci.com/', 'bank'], ['https://www.allobank.com/', 'bank'], ['https://blubybcadigital.id/', 'bank'], ['https://www.bankneocommerce.co.id/id/home', 'bank'],
  ['https://www.superbank.id/', 'bank'], ['https://www.bankjakarta.co.id/', 'bank'], ['https://www.hsbc.co.id/en-id/', 'bank'], ['https://www.pegadaian.co.id/promo-pegadaian', 'bank'], ['https://www.visa.co.id/', 'bank'], ['https://www.mastercard.com/us/en.html', 'bank'],
  ['https://www.grab.com/id/', 'layanan'], ['https://taximaxim.com/id', 'layanan'], ['https://kredivo.com/', 'layanan'], ['https://bibit.id/', 'investasi'], ['https://ajaib.co.id/', 'investasi'], ['https://indodax.com/', 'investasi'],
  ['https://www.garuda-indonesia.com/oc/en/', 'layanan'], ['https://www.booking.com/', 'global'], ['https://www.zalora.co.id/', 'marketplace'], ['https://alfagift.id/', 'marketplace'], ['https://www.klikindomaret.com/', 'marketplace'],
  ['https://www.ninjaxpress.co/id-id', 'kurir'], ['https://spx.co.id/id', 'kurir'], ['https://www.dhl.com/us-en/home.html?locale=true', 'kurir'], ['https://www.usps.com/', 'kurir'], ['https://www.royalmail.com/', 'kurir'],
  ['https://im3.id/portal/id/indexpersonal', 'layanan'], ['https://www.bpjsketenagakerjaan.go.id/', 'pemerintah'], ['https://www.youtube.com/', 'global'], ['https://x.com/', 'global'], ['https://store.steampowered.com/', 'global'], ['https://outlook.live.com/mail/', 'global'],
]

/** Tautan tiruan fiktif yang baru. Harapan: berbahaya. */
export const TIRUAN_BARU: Uji[] = [
  // Merek dengan tambahan kata atau tanda hubung
  ['https://grab-voucher-gratis.contoh/klaim', 'merek dan kata umpan'], ['https://kredivo-cs-resmi.contoh', 'merek dan kata umpan'], ['https://pegadaian-lelang-2026.contoh', 'merek dan kata umpan'], ['https://usps-redelivery.contoh/pay', 'merek dan kata umpan'],
  ['https://royalmail-unpaid-fee.contoh/parcel', 'merek dan kata umpan'], ['https://netflix-billing-update.contoh/login', 'merek dan kata umpan'], ['https://my-dhl-parcel.contoh/track', 'merek dan kata umpan'], ['https://spx-alamat-salah.contoh', 'merek dan kata umpan'], ['https://bpjs-cair-tunai.contoh/daftar', 'merek dan kata umpan'],
  // Ejaan mirip
  ['https://gojeck.contoh/login', 'ejaan mirip'], ['https://netfliix.contoh', 'ejaan mirip'], ['https://rnandiri.contoh/masuk', 'ejaan mirip'], ['https://akuIaku.contoh/pinjaman', 'ejaan mirip'], ['https://1ndomaret.contoh/undian', 'ejaan mirip'], ['https://dicsord.contoh/nitro', 'ejaan mirip'],
  // Subdomain menipu
  ['https://www.bri.co.id.layanan-tarif.contoh/setuju', 'subdomain menipu'], ['https://login.microsoft.com.mail-session.contoh', 'subdomain menipu'], ['https://shopee.co.id-voucher.contoh/klaim', 'subdomain menipu'], ['https://usps.com-tracking-update.contoh/address', 'subdomain menipu'],
  // Halaman masuk palsu di layanan gratisan
  ['https://fiktifsuspect-bca-login.web[.]app', 'layanan gratisan'], ['https://fiktifsuspect-verify-account.vercel[.]app/login', 'layanan gratisan'], ['https://fiktifsuspect-klaim-hadiah.netlify[.]app/', 'layanan gratisan'], ['https://fiktifsuspect.github[.]io/instagram/login.html', 'layanan gratisan'], ['https://docs.google.com/forms/d/e/fiktifsuspect-verifikasi-rekening-bri/viewform', 'layanan gratisan'],
  // Menyamar sebagai berkas
  ['https://undangan-digital.contoh/Undangan_Pernikahan.pdf.apk', 'menyamar berkas'], ['https://cek-surat.contoh/Surat_Tilang.pdf.exe', 'menyamar berkas'], ['https://foto-paket.contoh/lihat_foto_paket.jpg.apk?dl=1', 'menyamar berkas'], ['https://fiktifsuspect-tagihan[.]zip', 'menyamar berkas'], ['https://surat-tilang.pdf-elektronik.contoh/buka', 'menyamar berkas'],
  // Huruf dari alfabet lain, IP, dan trik alamat
  ['https://\u0440aypal.contoh/login', 'aksara lain'], ['https://sh\u03BFpee.contoh', 'aksara lain'], ['http://3221226219/login', 'IP mentah'], ['https://www.google.com@fiktif-masuk.contoh/verify', 'trik @'], ['https://www.google.com/url?q=https://fiktif-klaim.contoh/login', 'pengalihan'],
  // Kata umpan bahasa Inggris tanpa merek
  ['https://secure-account-update.contoh/login', 'kata umpan'], ['https://claim-your-reward.contoh/verify?user=1', 'kata umpan'], ['https://unpaid-toll-notice.contoh/pay', 'kata umpan'], ['https://parcel-held-fee.contoh/address', 'kata umpan'],
  // Sengaja sulit
  ['https://hotel-rating-team.contoh/join', 'sulit'], ['https://e-tilang-nasional.contoh', 'sulit'], ['https://kurir-cepat.contoh/alamat', 'sulit'], ['https://quick-gain.contoh', 'sulit'], ['https://lumbung-rejeki.contoh/daftar', 'sulit'],
]

/** Pemendek dan tautan ringkas. Tujuannya memang tidak bisa diketahui dari tulisannya. Harapan: hati-hati, dengan penjelasan cara memeriksanya. */
export const PEMENDEK_BARU: Uji[] = [
  ['https://bit[.]ly/fiktifsuspect-a1', 'pemendek'], ['https://tinyurl[.]com/fiktifsuspect-b2', 'pemendek'], ['https://s[.]id/fiktifsuspect-c3', 'pemendek'], ['https://cutt[.]ly/fiktifsuspect-d4', 'pemendek'], ['https://is[.]gd/fiktifsuspect_e5', 'pemendek'],
  ['https://rb[.]gy/fiktifsuspect-f6', 'pemendek'], ['https://t[.]ly/fiktifsuspect-g7', 'pemendek'], ['https://linktr[.]ee/fiktifsuspect', 'pemendek'], ['https://shorturl[.]at/fiktifsuspect', 'pemendek'], ['https://ow[.]ly/fiktifsuspect', 'pemendek'],
]

/** Situs sungguhan yang tidak ada di daftar. Beberapa sengaja memuat potongan nama merek. Harapan: hati-hati, tidak pernah berbahaya. */
export const DI_LUAR_BARU: Uji[] = [
  ['https://www.bbc.com/news', 'berita'], ['https://edition.cnn.com/', 'berita'], ['https://www.liputan6.com/', 'berita'], ['https://www.tribunnews.com/', 'memuat tri'], ['https://www.brilio.net/', 'memuat bri'], ['https://www.tempo.co/', 'berita'],
  ['https://www.itb.ac.id/', 'kampus'], ['https://ugm.ac.id/id/', 'kampus'], ['https://stackoverflow.com/questions', 'global'], ['https://www.mozilla.org/id/', 'global'], ['https://www.python.org/downloads/', 'global'], ['https://www.nike.com/id/', 'global'],
  ['https://www.ikea.co.id/', 'belanja'], ['https://www.gramedia.com/', 'belanja'], ['https://www.halodoc.com/', 'kesehatan'], ['https://www.alodokter.com/', 'kesehatan'], ['https://www.ruangguru.com/', 'pendidikan'], ['https://www.bluebirdgroup.com/', 'transportasi'],
  ['https://www.linkedin.com/login', 'halaman masuk asli'], ['https://www.binance.com/en/login', 'halaman masuk asli'], ['https://wise.com/login', 'halaman masuk asli'], ['https://www.ups.com/track', 'kurir'], ['https://www.agoda.com/', 'perjalanan'], ['https://www.kai.id/', 'perjalanan'],
  ['https://www.smartfren.com/', 'layanan'], ['https://grabcad.com/', 'memuat grab'], ['https://www.visahq.com/', 'memuat visa'], ['https://www.zoominfo.com/', 'memuat zoom'], ['https://www.danareksa.co.id/', 'memuat dana'], ['https://my-portfolio-2026.vercel.app/', 'hosting gratis'],
]

export const ANEH_BARU: string[] = ['https://bca.co.id?x=1#y', 'https://bca.co.id#@contoh', 'https://a.b.c.d.e.f.g.h.contoh', 'http://0x7f000001/', 'http://127.1/', 'https://\u202Emoc.acb.contoh', 'https://bca\u200B.co.id/', 'bca . co . id', 'https:\\\\bca.co.id\\login', 'ftp://berkas.contoh/a.zip', 'https://user:pass@contoh.contoh/', 'https://contoh.contoh/?a=' + '%'.repeat(500), 'tel:+62811', '\u0628\u0646\u0643.contoh', 'https://\u94F6\u884C.contoh/\u767B\u5F55', 'https://-bca-.contoh', '\n\n\nhttps://bca.co.id\n\n', 'https://bca.co.id/ https://bca-hadiah.contoh/', 'https://contoh.contoh/' + 'a.apk/'.repeat(300)]

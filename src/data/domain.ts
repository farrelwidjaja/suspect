/**
 * Domain resmi untuk pembanding di pemeriksa tautan. Tiap domain dibuka satu per satu pada 23 Desember 2026 dan judul halamannya dicatat
 * di docs/domain-resmi.md, kecuali yang bertanda kanal: tiga alamat pelaporan resmi yang situsnya menolak dibuka dari tempat kami memeriksa.
 * Merek yang tidak bisa dipastikan sengaja tidak dimasukkan. Jumlahnya dicocokkan dengan catatan itu oleh tests/tautan.test.ts.
 * samar: nama merek yang juga kata biasa, jadi baru dihitung kalau ditemani kata umpan atau berdiri sendiri.
 */
export interface Merek { nama: string; kunci: string[]; domain: string[]; /** Alamat yang dibuka saat pengguna mengetuk tautan resminya. */ buka: string; samar?: boolean; kanal?: boolean }

export const MEREK: Merek[] = [
  // Bank
  { nama: 'BCA', kunci: ['bca', 'klikbca'], domain: ['bca.co.id', 'klikbca.com'], buka: 'www.bca.co.id' },
  { nama: 'Bank Mandiri', kunci: ['bankmandiri', 'mandiri', 'livin'], domain: ['bankmandiri.co.id'], buka: 'www.bankmandiri.co.id', samar: true },
  { nama: 'BRI', kunci: ['bri', 'brimo', 'bankbri'], domain: ['bri.co.id'], buka: 'www.bri.co.id' },
  { nama: 'BNI', kunci: ['bni'], domain: ['bni.co.id'], buka: 'www.bni.co.id' },
  { nama: 'BTN', kunci: ['btn'], domain: ['btn.co.id'], buka: 'www.btn.co.id' },
  { nama: 'BSI', kunci: ['bsi', 'bankbsi'], domain: ['bankbsi.co.id'], buka: 'www.bankbsi.co.id' },
  { nama: 'CIMB Niaga', kunci: ['cimb', 'cimbniaga'], domain: ['cimbniaga.co.id'], buka: 'www.cimbniaga.co.id' },
  { nama: 'Danamon', kunci: ['danamon'], domain: ['danamon.co.id'], buka: 'www.danamon.co.id' },
  { nama: 'OCBC', kunci: ['ocbc'], domain: ['ocbc.id'], buka: 'www.ocbc.id' },
  { nama: 'Bank Jago', kunci: ['jago', 'bankjago'], domain: ['jago.com'], buka: 'www.jago.com', samar: true },
  { nama: 'SeaBank', kunci: ['seabank'], domain: ['seabank.co.id'], buka: 'www.seabank.co.id' },
  { nama: 'Maybank', kunci: ['maybank'], domain: ['maybank.co.id'], buka: 'www.maybank.co.id' },
  { nama: 'Jenius', kunci: ['jenius'], domain: ['jenius.com'], buka: 'www.jenius.com', samar: true },
  { nama: 'SMBC Indonesia', kunci: ['smbci', 'smbc', 'btpn'], domain: ['smbci.com'], buka: 'www.smbci.com' },
  { nama: 'Allo Bank', kunci: ['allobank'], domain: ['allobank.com'], buka: 'www.allobank.com' },
  { nama: 'blu by BCA Digital', kunci: ['blubybcadigital', 'bcadigital'], domain: ['blubybcadigital.id'], buka: 'blubybcadigital.id' },
  { nama: 'Bank Neo Commerce', kunci: ['bankneocommerce', 'neobank'], domain: ['bankneocommerce.co.id'], buka: 'www.bankneocommerce.co.id' },
  { nama: 'Superbank', kunci: ['superbank'], domain: ['superbank.id'], buka: 'www.superbank.id' },
  { nama: 'Bank Jakarta', kunci: ['bankjakarta', 'bankdki'], domain: ['bankjakarta.co.id'], buka: 'www.bankjakarta.co.id' },
  { nama: 'HSBC Indonesia', kunci: ['hsbc'], domain: ['hsbc.co.id'], buka: 'www.hsbc.co.id' },
  { nama: 'Pegadaian', kunci: ['pegadaian'], domain: ['pegadaian.co.id'], buka: 'www.pegadaian.co.id' },
  { nama: 'Visa', kunci: ['visa'], domain: ['visa.co.id'], buka: 'www.visa.co.id', samar: true },
  { nama: 'Mastercard', kunci: ['mastercard'], domain: ['mastercard.com'], buka: 'www.mastercard.com' },
  // Dompet digital dan transportasi
  { nama: 'GoPay', kunci: ['gopay'], domain: ['gopay.co.id'], buka: 'gopay.co.id' },
  { nama: 'Gojek', kunci: ['gojek'], domain: ['gojek.com'], buka: 'www.gojek.com' },
  { nama: 'OVO', kunci: ['ovo'], domain: ['ovo.id'], buka: 'www.ovo.id' },
  { nama: 'DANA', kunci: ['dana', 'danakaget'], domain: ['dana.id'], buka: 'www.dana.id', samar: true },
  { nama: 'LinkAja', kunci: ['linkaja'], domain: ['linkaja.id'], buka: 'www.linkaja.id' },
  { nama: 'ShopeePay', kunci: ['shopeepay'], domain: ['shopeepay.co.id'], buka: 'www.shopeepay.co.id' },
  { nama: 'Grab', kunci: ['grab', 'grabfood', 'grabpay'], domain: ['grab.com'], buka: 'www.grab.com/id/', samar: true },
  { nama: 'Maxim', kunci: ['maxim', 'taximaxim'], domain: ['taximaxim.com'], buka: 'taximaxim.com/id', samar: true },
  { nama: 'Kredivo', kunci: ['kredivo'], domain: ['kredivo.com'], buka: 'kredivo.com' },
  { nama: 'Akulaku', kunci: ['akulaku'], domain: ['akulaku.com'], buka: 'www.akulaku.com' },
  { nama: 'Bibit', kunci: ['bibit'], domain: ['bibit.id'], buka: 'bibit.id', samar: true },
  { nama: 'Ajaib', kunci: ['ajaib'], domain: ['ajaib.co.id'], buka: 'ajaib.co.id', samar: true },
  { nama: 'Stockbit', kunci: ['stockbit'], domain: ['stockbit.com'], buka: 'stockbit.com' },
  { nama: 'Pluang', kunci: ['pluang'], domain: ['pluang.com'], buka: 'pluang.com' },
  { nama: 'Indodax', kunci: ['indodax'], domain: ['indodax.com'], buka: 'indodax.com' },
  { nama: 'Garuda Indonesia', kunci: ['garuda', 'garudaindonesia'], domain: ['garuda-indonesia.com'], buka: 'www.garuda-indonesia.com', samar: true },
  { nama: 'Booking.com', kunci: ['booking', 'bookingcom'], domain: ['booking.com'], buka: 'www.booking.com', samar: true },
  { nama: 'Airbnb', kunci: ['airbnb'], domain: ['airbnb.com'], buka: 'www.airbnb.com' },
  // Belanja
  { nama: 'Shopee', kunci: ['shopee'], domain: ['shopee.co.id'], buka: 'shopee.co.id' },
  { nama: 'Tokopedia', kunci: ['tokopedia'], domain: ['tokopedia.com'], buka: 'www.tokopedia.com' },
  { nama: 'Lazada', kunci: ['lazada'], domain: ['lazada.co.id'], buka: 'www.lazada.co.id' },
  { nama: 'Blibli', kunci: ['blibli'], domain: ['blibli.com'], buka: 'www.blibli.com' },
  { nama: 'tiket.com', kunci: ['tiket'], domain: ['tiket.com'], buka: 'www.tiket.com', samar: true },
  { nama: 'OLX', kunci: ['olx'], domain: ['olx.co.id'], buka: 'www.olx.co.id' },
  { nama: 'Zalora', kunci: ['zalora'], domain: ['zalora.co.id'], buka: 'www.zalora.co.id' },
  { nama: 'Alfamart', kunci: ['alfamart'], domain: ['alfamart.co.id'], buka: 'alfamart.co.id' },
  { nama: 'Alfagift', kunci: ['alfagift'], domain: ['alfagift.id'], buka: 'alfagift.id' },
  { nama: 'Indomaret', kunci: ['indomaret'], domain: ['indomaret.co.id'], buka: 'www.indomaret.co.id' },
  { nama: 'Klik Indomaret', kunci: ['klikindomaret'], domain: ['klikindomaret.com'], buka: 'www.klikindomaret.com' },
  { nama: 'eBay', kunci: ['ebay'], domain: ['ebay.com'], buka: 'www.ebay.com' },
  // Kurir
  { nama: 'JNE', kunci: ['jne'], domain: ['jne.co.id'], buka: 'www.jne.co.id' },
  { nama: 'J&T Express', kunci: ['jnt', 'jntexpress'], domain: ['jet.co.id'], buka: 'www.jet.co.id' },
  { nama: 'SiCepat', kunci: ['sicepat'], domain: ['sicepat.com'], buka: 'www.sicepat.com' },
  { nama: 'Anteraja', kunci: ['anteraja'], domain: ['anteraja.id'], buka: 'anteraja.id' },
  { nama: 'TIKI', kunci: ['tiki'], domain: ['tiki.id'], buka: 'www.tiki.id' },
  { nama: 'Lion Parcel', kunci: ['lionparcel'], domain: ['lionparcel.com'], buka: 'lionparcel.com' },
  { nama: 'Ninja Xpress', kunci: ['ninjaxpress', 'ninjavan'], domain: ['ninjaxpress.co'], buka: 'www.ninjaxpress.co/id-id' },
  { nama: 'ID Express', kunci: ['idexpress'], domain: ['idexpress.com'], buka: 'www.idexpress.com' },
  { nama: 'SPX Express', kunci: ['spx', 'spxexpress'], domain: ['spx.co.id'], buka: 'spx.co.id' },
  { nama: 'Wahana', kunci: ['wahana'], domain: ['wahana.com'], buka: 'www.wahana.com', samar: true },
  { nama: 'DHL', kunci: ['dhl'], domain: ['dhl.com'], buka: 'www.dhl.com' },
  { nama: 'FedEx', kunci: ['fedex'], domain: ['fedex.com'], buka: 'www.fedex.com' },
  { nama: 'USPS', kunci: ['usps'], domain: ['usps.com'], buka: 'www.usps.com' },
  { nama: 'Royal Mail', kunci: ['royalmail'], domain: ['royalmail.com'], buka: 'www.royalmail.com' },
  // Kerja lepas
  { nama: 'Fiverr', kunci: ['fiverr'], domain: ['fiverr.com'], buka: 'www.fiverr.com' },
  { nama: 'Freelancer', kunci: ['freelancer'], domain: ['freelancer.com'], buka: 'www.freelancer.com', samar: true },
  { nama: 'Sribu', kunci: ['sribu'], domain: ['sribu.com'], buka: 'www.sribu.com', samar: true },
  { nama: 'Fastwork', kunci: ['fastwork'], domain: ['fastwork.id'], buka: 'fastwork.id' },
  // Layanan umum dan pemerintah
  { nama: 'Telkomsel', kunci: ['telkomsel'], domain: ['telkomsel.com'], buka: 'www.telkomsel.com' },
  { nama: 'PLN', kunci: ['pln'], domain: ['pln.co.id'], buka: 'www.pln.co.id' },
  { nama: 'BPJS Kesehatan', kunci: ['bpjs', 'bpjskesehatan'], domain: ['bpjs-kesehatan.go.id'], buka: 'www.bpjs-kesehatan.go.id' },
  { nama: 'Direktorat Jenderal Pajak', kunci: ['pajak', 'djp'], domain: ['pajak.go.id'], buka: 'www.pajak.go.id', samar: true },
  { nama: 'OJK', kunci: ['ojk'], domain: ['ojk.go.id'], buka: 'ojk.go.id', kanal: true },
  { nama: 'Komdigi', kunci: ['komdigi'], domain: ['komdigi.go.id'], buka: 'www.komdigi.go.id' },
  { nama: 'Cek Rekening', kunci: ['cekrekening'], domain: ['cekrekening.id'], buka: 'cekrekening.id', kanal: true },
  { nama: 'Aduan Nomor', kunci: ['aduannomor'], domain: ['aduannomor.id'], buka: 'aduannomor.id', kanal: true },
  { nama: 'IndiHome', kunci: ['indihome'], domain: ['indihome.co.id'], buka: 'indihome.co.id' },
  { nama: 'IM3', kunci: ['im3'], domain: ['im3.id'], buka: 'im3.id' },
  { nama: 'XL', kunci: ['myxl', 'xlaxiata'], domain: ['xl.co.id'], buka: 'www.xl.co.id' },
  { nama: 'Tri', kunci: ['tri'], domain: ['tri.co.id'], buka: 'tri.co.id', samar: true },
  { nama: 'BPJS Ketenagakerjaan', kunci: ['bpjsketenagakerjaan', 'jamsostek'], domain: ['bpjsketenagakerjaan.go.id'], buka: 'www.bpjsketenagakerjaan.go.id' },
  // Global
  { nama: 'Google', kunci: ['google', 'gmail'], domain: ['google.com'], buka: 'www.google.com' },
  { nama: 'WhatsApp', kunci: ['whatsapp'], domain: ['whatsapp.com'], buka: 'www.whatsapp.com' },
  { nama: 'Facebook', kunci: ['facebook'], domain: ['facebook.com'], buka: 'www.facebook.com' },
  { nama: 'Instagram', kunci: ['instagram'], domain: ['instagram.com'], buka: 'www.instagram.com' },
  { nama: 'Telegram', kunci: ['telegram'], domain: ['telegram.org'], buka: 'telegram.org' },
  { nama: 'TikTok', kunci: ['tiktok'], domain: ['tiktok.com'], buka: 'www.tiktok.com' },
  { nama: 'Netflix', kunci: ['netflix'], domain: ['netflix.com'], buka: 'www.netflix.com' },
  { nama: 'Apple', kunci: ['apple', 'icloud'], domain: ['apple.com'], buka: 'www.apple.com', samar: true },
  { nama: 'Microsoft', kunci: ['microsoft', 'outlook'], domain: ['microsoft.com', 'outlook.live.com'], buka: 'www.microsoft.com' },
  { nama: 'Spotify', kunci: ['spotify'], domain: ['spotify.com'], buka: 'www.spotify.com' },
  { nama: 'YouTube', kunci: ['youtube'], domain: ['youtube.com'], buka: 'www.youtube.com' },
  { nama: 'X', kunci: ['twitter'], domain: ['x.com'], buka: 'x.com' },
  { nama: 'Discord', kunci: ['discord'], domain: ['discord.com'], buka: 'discord.com' },
  { nama: 'Steam', kunci: ['steam', 'steampowered'], domain: ['steampowered.com'], buka: 'store.steampowered.com', samar: true },
  { nama: 'Roblox', kunci: ['roblox'], domain: ['roblox.com'], buka: 'www.roblox.com' },
  { nama: 'Samsung', kunci: ['samsung'], domain: ['samsung.com'], buka: 'www.samsung.com/id/' },
  { nama: 'Zoom', kunci: ['zoom'], domain: ['zoom.us', 'zoom.com'], buka: 'www.zoom.com', samar: true },
  { nama: 'Dropbox', kunci: ['dropbox'], domain: ['dropbox.com'], buka: 'www.dropbox.com' },
  { nama: 'Canva', kunci: ['canva'], domain: ['canva.com'], buka: 'www.canva.com' },
  { nama: 'Yahoo', kunci: ['yahoo'], domain: ['yahoo.com'], buka: 'www.yahoo.com' },
]

export const JUMLAH_DOMAIN = MEREK.reduce((n, m) => n + m.domain.length, 0)
export const JUMLAH_KANAL = MEREK.reduce((n, m) => n + (m.kanal ? m.domain.length : 0), 0)
export const JUMLAH_DIBUKA = JUMLAH_DOMAIN - JUMLAH_KANAL

/**
 * Merek yang sering ditiru tetapi domain resminya tidak bisa kami periksa (alasannya di docs/domain-resmi.md).
 * Hanya dipakai untuk memberi tahu pengguna bahwa pembandingnya tidak ada. Tidak memengaruhi skor atau vonis.
 * samar: nama yang juga kata atau singkatan biasa, jadi hanya disebut kalau berdiri sendiri di nama situs atau ditemani kata umpan.
 */
export const BELUM_DIPERIKSA: { nama: string; kunci: string[]; samar?: boolean }[] = [
  { nama: 'PayPal', kunci: ['paypal'] }, { nama: 'Amazon', kunci: ['amazon'] }, { nama: 'LinkedIn', kunci: ['linkedin'] }, { nama: 'Binance', kunci: ['binance'] }, { nama: 'Western Union', kunci: ['westernunion'] }, { nama: 'Upwork', kunci: ['upwork'] },
  { nama: 'Traveloka', kunci: ['traveloka'] }, { nama: 'Bukalapak', kunci: ['bukalapak'] }, { nama: 'Pos Indonesia', kunci: ['posindonesia', 'posind'] }, { nama: 'Permata Bank', kunci: ['permatabank'] }, { nama: 'Bank Mega', kunci: ['bankmega'] }, { nama: 'MyPertamina', kunci: ['mypertamina', 'pertamina'] }, { nama: 'Smartfren', kunci: ['smartfren'] },
  { nama: 'Agoda', kunci: ['agoda'], samar: true }, { nama: 'Panin', kunci: ['panin', 'paninbank'], samar: true }, { nama: 'UOB', kunci: ['uob'], samar: true }, { nama: 'UPS', kunci: ['ups'], samar: true }, { nama: 'Wise', kunci: ['wise'], samar: true }, { nama: 'KAI', kunci: ['kai', 'keretaapi'], samar: true },
]

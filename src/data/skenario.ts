export type Aksi = 'klik' | 'balas' | 'abaikan' | 'verifikasi' | 'lapor'
export type Level = 'aman' | 'cukup' | 'kurang' | 'bahaya'
export type JenisLangkah = 'data' | 'uang' | 'kendali' | 'sebar' | 'tahan' | 'tenang'

export interface Langkah {
  jenis: JenisLangkah
  /** Tulisan pendek yang ikut bergerak di jalur 3D. */
  label: string
  teks: string
  /** Rupiah simulasi yang berpindah pada langkah ini. */
  rugi?: number
}

export interface Pilihan {
  label?: string
  detail: string
  level: Level
  judul: string
  isi: string
  alur?: Langkah[]
}

export type Lampiran = { jenis: 'berkas' | 'foto' | 'qr'; nama: string; ket: string; tanda?: number }

export interface Skenario {
  id: string
  modus: string
  /** Pesan sungguhan yang diselipkan supaya pemain belajar membedakan, bukan sekadar curiga. */
  asli?: boolean
  /** Keadaan pemain yang perlu diketahui sebelum menilai pesan. */
  latar?: string
  /** Adegan tenang untuk pesan asli. */
  damai?: Langkah[]
  pengirim: string
  nomor: string
  inisial: string
  kanal: 'Chat' | 'SMS' | 'Grup'
  jam: string
  /** [[n|teks]] menandai potongan yang dijelaskan oleh tanda ke-n. */
  pesan: string[]
  lampiran?: Lampiran
  tanda: { judul: string; isi: string }[]
  pilihan: Record<Aksi, Pilihan>
  /** Alur bahaya yang bisa ditonton setelah pemain memilih dengan aman. */
  contohAksi?: 'klik' | 'balas'
}

export const POIN: Record<Level, number> = { aman: 10, cukup: 6, kurang: 3, bahaya: 0 }
export const URUTAN_AKSI: Aksi[] = ['klik', 'balas', 'abaikan', 'verifikasi', 'lapor']
export const NAMA_AKSI: Record<Aksi, string> = {
  klik: 'Klik tautan',
  balas: 'Balas',
  abaikan: 'Abaikan',
  verifikasi: 'Verifikasi lewat kanal resmi',
  lapor: 'Lapor',
}

// Semua nama, nomor, rekening, dan alamat situs di bawah ini fiktif.
// Akhiran .contoh tidak terdaftar sebagai domain, jadi tidak bisa dibuka.
export const SKENARIO: Skenario[] = [
  {
    id: 'undangan',
    modus: 'Undangan nikah berisi aplikasi',
    pengirim: 'Nomor tak dikenal',
    nomor: '+62 8xx-0000-1101',
    inisial: '?',
    kanal: 'Chat',
    jam: '07.12',
    pesan: [
      'Mohon doa restu 🙏 Tanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu ke pernikahan kami. [[1|Datang ya, jangan sampai tidak.]]',
      'Jam dan lokasinya ada di undangan digital ini. [[2|Kalau ponsel minta izin, pilih Izinkan saja.]]',
    ],
    lampiran: { jenis: 'berkas', nama: 'Undangan Rani dan Bayu.apk', ket: '4,2 MB', tanda: 3 },
    tanda: [
      { judul: 'Pengirim tidak memperkenalkan diri', isi: 'Kerabat yang mengundang biasanya menyebut namanya. Di sini kamu hanya diminta datang.' },
      { judul: 'Kamu disuruh mengizinkan semua akses', isi: 'Undangan tidak perlu membaca SMS atau mengendalikan ponselmu.' },
      { judul: 'Berkasnya berakhiran .apk', isi: 'APK adalah aplikasi Android. Undangan yang wajar berupa gambar, PDF, atau halaman web.' },
    ],
    contohAksi: 'klik',
    pilihan: {
      klik: {
        label: 'Buka berkas',
        detail: 'Pasang undangannya, siapa tahu dari kerabat',
        level: 'bahaya',
        judul: 'Ponselmu diintip penipu',
        isi: 'Yang terpasang bukan undangan, melainkan aplikasi pengintai. Penipu tidak perlu bertanya apa-apa lagi kepadamu.',
        alur: [
          { jenis: 'kendali', label: 'Izin baca SMS', teks: 'Aplikasi palsu terpasang dan mendapat izin membaca SMS di ponselmu.' },
          { jenis: 'data', label: 'Kode OTP', teks: 'Setiap SMS yang masuk, termasuk kode OTP dari bank, ikut terkirim ke server penipu.' },
          { jenis: 'uang', label: 'Rp3.500.000', teks: 'Dengan kode itu, uangmu dipindahkan ke rekening penipu.', rugi: 3500000 },
        ],
      },
      balas: {
        detail: '“Maaf, ini dari siapa ya?”',
        level: 'kurang',
        judul: 'Belum rugi, tapi nomormu ketahuan aktif',
        isi: 'Penipu bisa mengarang nama apa saja. Balasanmu juga memberi tahu bahwa nomor ini dipakai, jadi pesan serupa bisa datang lagi.',
      },
      abaikan: {
        detail: 'Biarkan pesannya, jangan buka berkasnya',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Berkas yang tidak dibuka tidak bisa berbuat apa-apa. Akan lebih baik lagi kalau nomornya dilaporkan supaya orang lain tidak kena.',
      },
      verifikasi: {
        detail: 'Tanya keluarga lewat nomor yang sudah kamu simpan',
        level: 'aman',
        judul: 'Tepat, tanya ke orang yang kamu kenal',
        isi: 'Kalau undangannya sungguhan, keluarga pasti tahu. Kamu mendapat kepastian tanpa menyentuh berkasnya.',
      },
      lapor: {
        detail: 'Blokir dan laporkan nomornya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, nomornya dilaporkan',
        isi: 'Kamu aman, dan laporanmu membantu melindungi calon korban berikutnya. Hapus juga berkasnya supaya tidak terbuka tanpa sengaja.',
      },
    },
  },
  {
    id: 'kurir',
    modus: 'Kurir palsu minta ongkir',
    pengirim: 'Kurir Ekspedisi Lintang',
    nomor: '+62 8xx-0000-2214',
    inisial: 'K',
    kanal: 'SMS',
    jam: '08.40',
    pesan: [
      '[[1|Paket Anda]] tertahan di gudang karena [[2|ongkir kurang Rp12.000]].',
      'Bayar [[3|sebelum pukul 17.00]] di [[4|lintang-antar.contoh/bayar]] atau paket dikembalikan ke pengirim.',
    ],
    tanda: [
      { judul: 'Tidak ada nomor resi', isi: 'Pesan kurir yang wajar menyebut nomor resi dan nama toko, sehingga bisa kamu cocokkan.' },
      { judul: 'Tagihannya kecil', isi: 'Jumlah kecil dipakai supaya kamu tidak curiga. Yang diincar adalah data kartumu.' },
      { judul: 'Kamu dikejar waktu', isi: 'Batas waktu membuat orang bertindak sebelum sempat memeriksa.' },
      { judul: 'Alamat situsnya bukan dari aplikasi belanjamu', isi: 'Ongkir dibayar saat belanja atau langsung ke kurir, bukan lewat tautan dari nomor asing.' },
    ],
    contohAksi: 'klik',
    pilihan: {
      klik: {
        detail: 'Bayar Rp12.000 supaya paket cepat sampai',
        level: 'bahaya',
        judul: 'Niatnya bayar Rp12.000, yang hilang jutaan',
        isi: 'Halaman pembayarannya palsu. Semua yang kamu ketik di sana langsung dibaca penipu.',
        alur: [
          { jenis: 'data', label: 'Nomor kartu', teks: 'Nomor kartu yang kamu ketik di halaman palsu terkirim ke server penipu.' },
          { jenis: 'data', label: 'Kode OTP', teks: 'Halaman itu lalu meminta kode OTP. Kode ini menjadi kunci untuk memakai kartumu.' },
          { jenis: 'uang', label: 'Rp2.750.000', teks: 'Yang ditarik jauh lebih besar daripada Rp12.000.', rugi: 2750000 },
        ],
      },
      balas: {
        detail: '“Baik, saya transfer sekarang”',
        level: 'bahaya',
        judul: 'Satu biaya disusul biaya berikutnya',
        isi: 'Begitu tahu kamu mau membayar, penipu akan terus mengarang biaya baru.',
        alur: [
          { jenis: 'uang', label: 'Rp12.000', teks: 'Ongkir yang diminta masuk ke rekening penipu.', rugi: 12000 },
          { jenis: 'uang', label: 'Rp350.000', teks: 'Muncul “biaya gudang” dan “biaya asuransi”. Paketnya sendiri tidak pernah ada.', rugi: 350000 },
        ],
      },
      abaikan: {
        detail: 'Biarkan, saya tidak menunggu paket',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Tidak ada yang hilang. Kalau suatu hari kamu memang sedang menunggu paket, periksa resinya di aplikasi tempatmu belanja.',
      },
      verifikasi: {
        detail: 'Cek status paket di aplikasi tempat belanja',
        level: 'aman',
        judul: 'Tepat, periksa dari sumbernya',
        isi: 'Status paket yang benar ada di aplikasi tempat kamu belanja. Kalau di sana tidak ada tagihan, berarti pesan ini bohong.',
      },
      lapor: {
        detail: 'Laporkan nomornya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, nomornya dilaporkan',
        isi: 'Kamu aman, dan laporanmu membuat nomor ini lebih cepat ditindaklanjuti.',
      },
    },
  },
  {
    id: 'bank',
    modus: 'Bank palsu minta kode OTP',
    pengirim: 'Layanan Bank Arunika',
    nomor: '+62 8xx-0000-3157',
    inisial: 'B',
    kanal: 'Chat',
    jam: '09.05',
    pesan: [
      'Kami dari [[1|Bank Arunika]]. Ada transaksi Rp4.900.000 dari rekening Anda.',
      'Jika bukan Anda, [[2|balas dengan kode OTP 6 angka]] yang baru masuk untuk membatalkan. Bisa juga lewat [[3|arunika-batal.contoh]].',
      '[[4|Waktu Anda 5 menit sebelum rekening diblokir.]]',
    ],
    tanda: [
      { judul: 'Mengaku bank, tetapi memakai nomor biasa', isi: 'Nama dan foto profil bisa dibuat siapa saja. Nama “bank” di layar bukan bukti.' },
      { judul: 'Meminta kode OTP', isi: 'OTP dipakai untuk menyetujui transaksi, bukan membatalkannya. Petugas bank tidak akan memintanya.' },
      { judul: 'Tautannya bukan situs bank', isi: 'Halaman seperti ini dibuat mirip bank supaya kamu mengetik PIN dan kata sandi.' },
      { judul: 'Menakut-nakuti dengan waktu', isi: 'Orang yang panik mudah menurut. Bank tidak memberi ultimatum lima menit lewat chat.' },
    ],
    contohAksi: 'balas',
    pilihan: {
      klik: {
        detail: 'Isi formulir pembatalan secepatnya',
        level: 'bahaya',
        judul: 'Formulirnya milik penipu',
        isi: 'Tidak ada transaksi yang dibatalkan. Justru data yang kamu isi dipakai untuk masuk ke rekeningmu.',
        alur: [
          { jenis: 'data', label: 'Kata sandi', teks: 'Nama pengguna dan kata sandi bankmu terkirim ke server penipu.' },
          { jenis: 'data', label: 'PIN', teks: 'Formulir meminta PIN “untuk verifikasi”. PIN itu juga ikut terkirim.' },
          { jenis: 'uang', label: 'Rp4.900.000', teks: 'Penipu masuk ke rekeningmu dan menguras saldonya.', rugi: 4900000 },
        ],
      },
      balas: {
        detail: 'Kirim kode OTP supaya transaksinya batal',
        level: 'bahaya',
        judul: 'Kode itu justru membuka rekeningmu',
        isi: 'Transaksinya baru terjadi setelah kamu memberikan kodenya. Penipu sudah siap di sisi lain, tinggal menunggu enam angka itu.',
        alur: [
          { jenis: 'data', label: 'Kode OTP', teks: 'Enam angka yang kamu kirim langsung dipakai penipu di aplikasi bank.' },
          { jenis: 'kendali', label: 'Akun diambil alih', teks: 'Akun bankmu sekarang terbuka di perangkat milik penipu.' },
          { jenis: 'uang', label: 'Rp4.900.000', teks: 'Transaksi yang tadinya cuma karangan kini benar-benar terjadi.', rugi: 4900000 },
        ],
      },
      abaikan: {
        detail: 'Tutup chat, jangan kirim kode apa pun',
        level: 'cukup',
        judul: 'Kamu selamat, tapi pastikan rekeningmu',
        isi: 'Tanpa OTP, penipu tidak bisa apa-apa. Tetap periksa mutasi rekening lewat aplikasi bank supaya hatimu tenang.',
      },
      verifikasi: {
        detail: 'Telepon bank lewat nomor di balik kartu ATM',
        level: 'aman',
        judul: 'Tepat, kamu yang menghubungi bank',
        isi: 'Nomor di balik kartu ATM berasal dari bank, bukan dari penipu. Petugas bisa memeriksa rekeningmu tanpa meminta OTP.',
      },
      lapor: {
        detail: 'Laporkan nomornya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, nomornya dilaporkan',
        isi: 'Kodemu tetap rahasia dan nomor penipunya dilaporkan. Beri tahu bankmu juga bahwa namanya dicatut.',
      },
    },
  },
  {
    id: 'undian',
    modus: 'Hadiah undian palsu',
    pengirim: 'Panitia Undian Purnama',
    nomor: '+62 8xx-0000-4477',
    inisial: 'P',
    kanal: 'SMS',
    jam: '10.20',
    pesan: [
      'SELAMAT! [[1|Nomor Anda terpilih]] sebagai pemenang mobil dan uang tunai Rp50.000.000.',
      '[[2|Kirim foto KTP dan bayar pajak pemenang Rp500.000]] ke Bank Contoh 000-000-4477 [[3|a.n. Dadang]].',
      'Klaim di [[4|undian-purnama.contoh]]. [[5|Hadiah hangus malam ini.]]',
    ],
    tanda: [
      { judul: 'Menang undian yang tidak pernah kamu ikuti', isi: 'Kalau kamu tidak pernah mendaftar, tidak ada undian yang bisa kamu menangkan.' },
      { judul: 'Meminta KTP dan uang lebih dulu', isi: 'Hadiah sungguhan tidak meminta pemenang mentransfer uang ke panitia.' },
      { judul: 'Rekeningnya atas nama pribadi', isi: 'Perusahaan memakai rekening perusahaan, bukan rekening perorangan.' },
      { judul: 'Tautannya asing', isi: 'Alamatnya tidak bisa kamu cocokkan dengan perusahaan mana pun.' },
      { judul: 'Diancam hangus malam ini', isi: 'Batas waktu dipasang supaya kamu bertindak sebelum sempat bertanya.' },
    ],
    contohAksi: 'balas',
    pilihan: {
      klik: {
        detail: 'Klaim hadiahnya sebelum hangus',
        level: 'bahaya',
        judul: 'Datamu yang jadi hadiah',
        isi: 'Formulir klaim itu dibuat untuk mengumpulkan identitas dan uang, bukan untuk membagikan mobil.',
        alur: [
          { jenis: 'data', label: 'Foto KTP', teks: 'Foto KTP dan nomor ponselmu masuk ke server penipu.' },
          { jenis: 'uang', label: 'Rp500.000', teks: '“Pajak pemenang” masuk ke rekening penipu.', rugi: 500000 },
          { jenis: 'sebar', label: 'Atas namamu', teks: 'Identitasmu bisa dipakai untuk menipu orang lain.' },
        ],
      },
      balas: {
        detail: 'Kirim foto KTP dan bukti transfer',
        level: 'bahaya',
        judul: 'Uang pajak pergi, hadiahnya tidak ada',
        isi: 'Setelah transfer pertama, biasanya muncul biaya lain. Begitu kamu berhenti membayar, panitianya menghilang.',
        alur: [
          { jenis: 'data', label: 'Foto KTP', teks: 'Foto KTP yang kamu kirim disimpan penipu.' },
          { jenis: 'uang', label: 'Rp500.000', teks: '“Pajak pemenang” masuk ke rekening penipu.', rugi: 500000 },
          { jenis: 'uang', label: 'Rp1.200.000', teks: 'Lalu muncul “biaya balik nama”. Mobilnya tetap tidak ada.', rugi: 1200000 },
        ],
      },
      abaikan: {
        detail: 'Hapus pesannya',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Hadiah palsu tidak bisa merugikan orang yang tidak menanggapinya. Rekening penipunya masih aktif, jadi melapor akan lebih membantu.',
      },
      verifikasi: {
        detail: 'Cari pengumuman pemenang di situs resminya',
        level: 'aman',
        judul: 'Tepat, cari pengumuman aslinya',
        isi: 'Ketik sendiri alamat resminya, jangan lewat tautan di pesan. Undian yang benar mengumumkan pemenang secara terbuka.',
      },
      lapor: {
        detail: 'Laporkan rekeningnya ke cekrekening.id',
        level: 'aman',
        judul: 'Bagus, rekeningnya dilaporkan',
        isi: 'Orang lain yang memeriksa rekening itu bisa tahu bahwa rekening tersebut pernah dilaporkan.',
      },
    },
  },
  {
    id: 'pinjol',
    modus: 'Pinjaman online ilegal',
    pengirim: 'Kredit Senja',
    nomor: '+62 8xx-0000-5520',
    inisial: 'K',
    kanal: 'SMS',
    jam: '11.47',
    pesan: [
      'Butuh dana? [[1|Rp5.000.000 cair 5 menit, tanpa cek apa pun!]]',
      'Unduh aplikasinya di [[2|kredit-senja.contoh/unduh]] lalu [[3|izinkan akses kontak dan galeri]].',
      '[[4|Biaya admin Rp350.000 dibayar di depan.]]',
    ],
    tanda: [
      { judul: 'Terlalu mudah', isi: 'Pemberi pinjaman yang sah tetap menilai kemampuanmu membayar.' },
      { judul: 'Aplikasinya diunduh dari tautan SMS', isi: 'Aplikasi di luar toko resmi tidak jelas siapa pembuatnya.' },
      { judul: 'Meminta akses kontak dan galeri', isi: 'Daftar kontak dan fotomu nanti dipakai untuk mempermalukan dan menekanmu.' },
      { judul: 'Bayar dulu sebelum cair', isi: 'Kamu yang butuh uang, tetapi justru diminta mengirim uang.' },
    ],
    contohAksi: 'klik',
    pilihan: {
      klik: {
        detail: 'Pasang aplikasinya, lumayan untuk kebutuhan mendesak',
        level: 'bahaya',
        judul: 'Kontak dan fotomu jadi alat menekan',
        isi: 'Uangnya belum tentu cair, tetapi isi ponselmu sudah telanjur berpindah tangan.',
        alur: [
          { jenis: 'kendali', label: 'Izin akses', teks: 'Aplikasi mendapat izin membuka kontak dan galeri ponselmu.' },
          { jenis: 'data', label: 'Kontak dan foto', teks: 'Daftar kontak dan foto disalin ke server mereka.' },
          { jenis: 'uang', label: 'Rp350.000', teks: '“Biaya admin” masuk ke rekening penipu.', rugi: 350000 },
          { jenis: 'sebar', label: 'Pesan ancaman', teks: 'Keluarga dan temanmu ikut menerima pesan yang mempermalukanmu.' },
        ],
      },
      balas: {
        detail: '“Mau, syaratnya apa saja?”',
        level: 'bahaya',
        judul: 'Syaratnya adalah data dan uangmu',
        isi: 'Kamu akan diminta mengirim foto KTP, lalu membayar biaya di depan. Pinjamannya terus ditunda.',
        alur: [
          { jenis: 'data', label: 'Foto KTP', teks: 'Foto KTP dan swafotomu terkirim ke server mereka.' },
          { jenis: 'uang', label: 'Rp350.000', teks: '“Biaya admin” masuk ke rekening penipu, pinjamannya tidak pernah cair.', rugi: 350000 },
        ],
      },
      abaikan: {
        detail: 'Hapus SMS-nya',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Isi ponselmu tetap milikmu. Kalau memang butuh pinjaman, pastikan dulu pemberinya berizin.',
      },
      verifikasi: {
        detail: 'Tanya izinnya ke Kontak OJK 157',
        level: 'aman',
        judul: 'Tepat, tanyakan izinnya dulu',
        isi: 'OJK mengawasi pinjaman online yang berizin. Bertanya dulu jauh lebih murah daripada menyesal kemudian.',
      },
      lapor: {
        detail: 'Laporkan nomornya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, nomornya dilaporkan',
        isi: 'SMS seperti ini dikirim ke banyak orang. Laporanmu membantu mereka yang sedang butuh uang dan mudah tergoda.',
      },
    },
  },
  {
    id: 'resi',
    modus: 'Pesan kurir sungguhan',
    asli: true,
    latar: 'Minggu lalu kamu memesan pot bunga lewat aplikasi belanja dan sudah membayarnya.',
    damai: [{ jenis: 'tenang', label: 'Kabar paket', teks: 'Pesannya datang dari kurir yang benar. Tidak ada data atau uang yang keluar dari ponselmu.' }],
    pengirim: 'Rudi, kurir',
    nomor: '+62 8xx-0000-1182',
    inisial: 'R',
    kanal: 'Chat',
    jam: '12.30',
    pesan: [
      'Siang Kak, saya Rudi dari Ekspedisi Lintang. [[1|Paket pot bunga dari Toko Kenanga, resi LT-0000-1182]], sudah sampai. Fotonya saya lampirkan.',
      '[[2|Sudah lunas, tidak ada biaya lagi.]] Rumahnya kosong, [[3|boleh saya titip di satpam?]]',
    ],
    lampiran: { jenis: 'foto', nama: 'Foto paket.jpg', ket: '0,3 MB', tanda: 4 },
    tanda: [
      { judul: 'Isinya cocok dengan pesananmu', isi: 'Nama barang, nama toko, dan nomor resinya disebut, jadi bisa kamu cocokkan.' },
      { judul: 'Tidak meminta uang', isi: 'Kurir palsu biasanya berujung pada biaya tambahan. Yang ini tidak.' },
      { judul: 'Permintaannya wajar', isi: 'Ia hanya bertanya di mana paket boleh dititipkan.' },
      { judul: 'Lampirannya gambar biasa', isi: 'Akhiran .jpg berarti gambar. Tetap baca akhiran berkas sebelum membukanya.' },
    ],
    pilihan: {
      klik: {
        label: 'Buka fotonya',
        detail: 'Lihat Foto paket.jpg dari kurir',
        level: 'cukup',
        judul: 'Aman, itu memang foto',
        isi: 'Berkas .jpg tidak memasang apa-apa di ponselmu. Kurirnya masih menunggu jawaban, jadi balas juga pesannya.',
      },
      balas: {
        detail: '“Boleh, titip di satpam. Terima kasih”',
        level: 'aman',
        judul: 'Tepat, tidak semua pesan itu penipuan',
        isi: 'Isinya cocok dengan pesananmu dan tidak meminta uang atau data. Waspada bukan berarti menolak semua orang.',
      },
      abaikan: {
        detail: 'Diamkan, takut penipuan',
        level: 'kurang',
        judul: 'Paketmu dibawa kembali ke gudang',
        isi: 'Berhati-hati itu baik. Tetapi pesan ini bisa dicek dalam semenit lewat resinya, jadi tidak perlu didiamkan.',
      },
      verifikasi: {
        detail: 'Cocokkan resinya di aplikasi belanja',
        level: 'aman',
        judul: 'Tepat, dan ternyata pesannya asli',
        isi: 'Resi dan nama tokonya sama. Memeriksa dulu selalu aman, baik pesannya asli maupun palsu.',
      },
      lapor: {
        detail: 'Laporkan nomornya ke aduannomor.id',
        level: 'kurang',
        judul: 'Kurir yang jujur ikut terlapor',
        isi: 'Laporan akan paling berguna kalau tanda bahayanya jelas. Periksa dulu, baru melapor.',
      },
    },
  },
  {
    id: 'loker',
    modus: 'Lowongan kerja palsu',
    pengirim: 'HRD Graha Semesta',
    nomor: '+62 8xx-0000-6038',
    inisial: 'H',
    kanal: 'Chat',
    jam: '13.15',
    pesan: [
      'Halo Kak, ada lowongan paruh waktu. Tugasnya cuma memberi suka dan ulasan, [[1|gaji Rp300.000 per hari, tanpa wawancara]].',
      'Daftar di [[2|kerja-santai.contoh]].',
      'Untuk membuka tugas pertama, [[3|deposit dulu Rp200.000]]. [[4|Uangnya pasti kembali beserta komisi.]]',
    ],
    tanda: [
      { judul: 'Upah besar untuk kerja sepele', isi: 'Tanpa wawancara dan tanpa syarat, tetapi bayarannya tinggi. Itu umpan.' },
      { judul: 'Tidak ada situs perusahaan', isi: 'Lowongan yang benar bisa ditemukan di situs atau akun resmi perusahaannya.' },
      { judul: 'Pelamar disuruh setor uang', isi: 'Bekerja berarti kamu dibayar, bukan kamu yang membayar.' },
      { judul: 'Janji pasti kembali', isi: 'Komisi kecil di awal sering dibayarkan supaya kamu berani menyetor lebih banyak.' },
    ],
    contohAksi: 'balas',
    pilihan: {
      klik: {
        detail: 'Daftar sekarang sebelum penuh',
        level: 'bahaya',
        judul: 'Yang kamu isi bukan lamaran kerja',
        isi: 'Halaman itu mengumpulkan identitasmu dan mengajakmu menyetor uang.',
        alur: [
          { jenis: 'data', label: 'Foto KTP', teks: 'Data diri dan nomor rekeningmu masuk ke server penipu.' },
          { jenis: 'uang', label: 'Rp200.000', teks: 'Deposit “tugas pertama” masuk ke rekening penipu.', rugi: 200000 },
        ],
      },
      balas: {
        detail: '“Saya mau, transfer ke mana?”',
        level: 'bahaya',
        judul: 'Setorannya makin lama makin besar',
        isi: 'Angka komisi di layar terus naik, tetapi tidak pernah bisa dicairkan.',
        alur: [
          { jenis: 'uang', label: 'Rp200.000', teks: 'Deposit pertama terkirim. Di layar tertulis komisimu sudah masuk.', rugi: 200000 },
          { jenis: 'uang', label: 'Rp1.500.000', teks: 'Untuk mencairkan komisi, kamu diminta menyetor lebih besar.', rugi: 1500000 },
          { jenis: 'data', label: 'Data rekening', teks: 'Nomor rekening dan identitasmu juga ikut tersimpan di server penipu.' },
        ],
      },
      abaikan: {
        detail: 'Biarkan, tidak masuk akal',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Kecurigaanmu benar. Ingatkan juga teman yang sedang mencari kerja, karena mereka sasaran utamanya.',
      },
      verifikasi: {
        detail: 'Cek lowongannya di situs resmi perusahaan',
        level: 'aman',
        judul: 'Tepat, cari perusahaannya sendiri',
        isi: 'Kalau lowongannya tidak ada di situs atau akun resmi perusahaan, jangan dilanjutkan.',
      },
      lapor: {
        detail: 'Laporkan nomornya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, nomornya dilaporkan',
        isi: 'Kamu tidak kehilangan uang dan membantu pencari kerja lain terhindar dari jebakan yang sama.',
      },
    },
  },
  {
    id: 'investasi',
    modus: 'Investasi bodong',
    pengirim: 'Grup Cuan Purnama',
    nomor: 'Kamu dimasukkan oleh nomor tak dikenal',
    inisial: 'C',
    kanal: 'Grup',
    jam: '14.02',
    pesan: [
      'Titip dana Rp1.000.000, jadi [[1|Rp1.500.000 dalam 7 hari]]. [[2|Dijamin tanpa risiko!]]',
      '[[3|Sudah banyak anggota yang cair, lihat testimoni di atas.]]',
      '[[4|Slot tinggal 3.]] Daftar di [[4|cuan-purnama.contoh]].',
    ],
    tanda: [
      { judul: 'Untung 50 persen dalam seminggu', isi: 'Makin tinggi untung yang dijanjikan, makin besar alasan untuk curiga.' },
      { judul: 'Dijamin tanpa risiko', isi: 'Setiap investasi punya risiko. Yang menjanjikan sebaliknya sedang berbohong.' },
      { judul: 'Testimoni sebagai bukti', isi: 'Isi grup bisa jadi rekan penipu sendiri. Tangkapan layar transfer pun mudah dipalsukan.' },
      { judul: 'Slot terbatas dan tautan asing', isi: 'Kamu didesak mendaftar sebelum sempat memeriksa izinnya.' },
    ],
    contohAksi: 'klik',
    pilihan: {
      klik: {
        detail: 'Daftar dengan Rp1.000.000 dulu untuk mencoba',
        level: 'bahaya',
        judul: 'Untungnya cuma angka di layar',
        isi: 'Situsnya menampilkan saldo yang terus naik supaya kamu menambah setoran. Uang aslinya sudah pergi sejak awal.',
        alur: [
          { jenis: 'data', label: 'Foto KTP', teks: 'Data pendaftaranmu masuk ke server penipu.' },
          { jenis: 'uang', label: 'Rp1.000.000', teks: 'Setoran pertama langsung masuk ke rekening penipu.', rugi: 1000000 },
          { jenis: 'uang', label: 'Rp2.000.000', teks: 'Saat mau menarik dana, kamu diminta membayar “biaya penarikan”.', rugi: 2000000 },
        ],
      },
      balas: {
        detail: '“Saya ikut, minta nomor rekeningnya”',
        level: 'bahaya',
        judul: 'Setoranmu tidak pernah diinvestasikan',
        isi: 'Uang anggota baru dipakai membayar anggota lama sampai akhirnya pengelola menghilang.',
        alur: [
          { jenis: 'uang', label: 'Rp1.000.000', teks: 'Setoranmu masuk ke rekening penipu.', rugi: 1000000 },
          { jenis: 'sebar', label: 'Ajak teman', teks: 'Kamu diminta mengajak keluarga dan teman, sehingga mereka ikut jadi korban.' },
        ],
      },
      abaikan: {
        detail: 'Keluar dari grup',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Keluar dari grup itu langkah baik. Anggota lain masih terancam, jadi melapor lebih membantu lagi.',
      },
      verifikasi: {
        detail: 'Tanya izinnya ke Kontak OJK 157',
        level: 'aman',
        judul: 'Tepat, periksa izinnya dulu',
        isi: 'Pastikan pengelolanya berizin sebelum memindahkan uang sepeser pun.',
      },
      lapor: {
        detail: 'Laporkan nomor pengajaknya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, pengajaknya dilaporkan',
        isi: 'Makin cepat dilaporkan, makin sedikit orang yang menyetor uang.',
      },
    },
  },
  {
    id: 'jualbeli',
    modus: 'Pembeli dengan bukti transfer palsu',
    pengirim: 'Pembeli sepeda',
    nomor: '+62 8xx-0000-7265',
    inisial: 'S',
    kanal: 'Chat',
    jam: '15.33',
    pesan: [
      'Halo, sepeda yang Kakak jual jadi saya ambil. [[1|Sudah saya transfer Rp1.850.000]], ternyata [[2|kelebihan Rp500.000]].',
      'Tolong [[3|kembalikan lebihnya ke rekening adik saya]] sekarang. Kurirnya sudah jalan.',
      'Kalau ragu, cek di [[4|bukti-transfer.contoh]].',
    ],
    lampiran: { jenis: 'foto', nama: 'Bukti transfer.jpg', ket: 'Rp1.850.000, berhasil', tanda: 1 },
    tanda: [
      { judul: 'Bukti transfer bukan bukti uang masuk', isi: 'Gambar mudah diedit. Yang bisa dipercaya hanya mutasi di rekeningmu sendiri.' },
      { judul: 'Alasan kelebihan bayar', isi: 'Kamu dibuat merasa berutang supaya buru-buru mengirim uang.' },
      { judul: 'Dikembalikan ke rekening orang lain', isi: 'Pengembalian dana seharusnya kembali ke rekening yang mengirim.' },
      { judul: 'Tautan untuk “mengecek” transfer', isi: 'Mutasi cukup dilihat di aplikasi bankmu. Halaman ini memancing kata sandimu.' },
    ],
    contohAksi: 'balas',
    pilihan: {
      klik: {
        detail: 'Cek transfernya lewat tautan itu',
        level: 'bahaya',
        judul: 'Halaman cek transfer itu palsu',
        isi: 'Kamu diminta masuk dengan akun bank, dan semua yang kamu ketik dibaca penipu.',
        alur: [
          { jenis: 'data', label: 'Kata sandi', teks: 'Nama pengguna dan kata sandi bankmu terkirim ke server penipu.' },
          { jenis: 'data', label: 'Kode OTP', teks: 'Halaman itu lalu meminta kode OTP untuk “melihat bukti”.' },
          { jenis: 'uang', label: 'Rp2.300.000', teks: 'Bukannya menerima uang, saldomu justru berkurang.', rugi: 2300000 },
        ],
      },
      balas: {
        detail: '“Baik, saya kembalikan Rp500.000”',
        level: 'bahaya',
        judul: 'Kamu mengembalikan uang yang tidak pernah ada',
        isi: 'Tidak pernah ada transfer masuk. Kalau kurirnya sempat datang, sepedamu juga ikut hilang.',
        alur: [
          { jenis: 'uang', label: 'Rp500.000', teks: 'Uangmu sendiri yang terkirim ke rekening penipu.', rugi: 500000 },
          { jenis: 'data', label: 'Alamat rumah', teks: 'Alamat dan nomor ponselmu juga sudah dipegang penipu.' },
        ],
      },
      abaikan: {
        detail: 'Diamkan, jangan kirim barang',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Uang dan sepedamu aman. Namun, memeriksa mutasi akan memberimu jawaban yang pasti.',
      },
      verifikasi: {
        detail: 'Cek mutasi di aplikasi bankmu sendiri',
        level: 'aman',
        judul: 'Tepat, percaya mutasi, bukan gambar',
        isi: 'Kalau uangnya belum ada di mutasi, berarti belum ada pembayaran. Tidak ada yang perlu dikembalikan.',
      },
      lapor: {
        detail: 'Laporkan rekening “adiknya” ke cekrekening.id',
        level: 'aman',
        judul: 'Bagus, rekeningnya dilaporkan',
        isi: 'Laporkan juga akun pembelinya di aplikasi jual beli supaya penjual lain tidak kena.',
      },
    },
  },
  {
    id: 'qris',
    modus: 'Kode QRIS palsu',
    pengirim: 'Warung Bu Tini (nomor baru)',
    nomor: '+62 8xx-0000-8812',
    inisial: 'W',
    kanal: 'Chat',
    jam: '16.18',
    pesan: [
      'Halo Kak, [[1|ini nomor baru]] Bu Tini. [[2|QRIS warung ganti]], yang lama rusak. Mulai sekarang bayar ke gambar ini ya.',
      '[[3|Nama penerimanya memang beda, TOKO JAYA 88, tidak usah dipikirkan.]]',
      'Bon kemarin masih Rp85.000, tolong dibayar sekarang.',
    ],
    lampiran: { jenis: 'qr', nama: 'QRIS baru.jpg', ket: 'Penerima: TOKO JAYA 88', tanda: 2 },
    tanda: [
      { judul: 'Mengaku kenalan dengan nomor baru', isi: 'Siapa pun bisa memakai nama Bu Tini. Pastikan dulu lewat nomor lamanya.' },
      { judul: 'Kode bayar tiba-tiba diganti', isi: 'Kode QR tidak bisa dibaca mata. Kamu tidak tahu uangnya ke mana sebelum nama penerima muncul.' },
      { judul: 'Nama penerima berbeda', isi: 'Inilah tanda terpenting. Kalau namanya tidak cocok, batalkan pembayaran.' },
    ],
    contohAksi: 'klik',
    pilihan: {
      klik: {
        label: 'Pindai dan bayar',
        detail: 'Bayar bon Rp85.000 ke QRIS baru',
        level: 'bahaya',
        judul: 'Uangnya tidak sampai ke Bu Tini',
        isi: 'Pembayarannya berhasil, tetapi ke orang yang salah. Bonmu di warung masih ada.',
        alur: [
          { jenis: 'uang', label: 'Rp85.000', teks: 'Pembayaranmu masuk ke rekening penipu atas nama lain.', rugi: 85000 },
          { jenis: 'sebar', label: 'QRIS palsu', teks: 'Kode yang sama dikirim ke pelanggan lain. Banyak yang tidak sadar karena jumlahnya kecil.' },
        ],
      },
      balas: {
        detail: '“Benar ini Bu Tini?”',
        level: 'kurang',
        judul: 'Penipu tinggal menjawab “iya”',
        isi: 'Bertanya ke nomor yang mencurigakan bukan verifikasi. Tanyakan lewat jalur lain yang sudah kamu kenal.',
      },
      abaikan: {
        detail: 'Jangan bayar dulu',
        level: 'cukup',
        judul: 'Kamu selamat',
        isi: 'Uangmu aman. Tetapi Bu Tini belum tahu namanya dicatut, jadi sebaiknya beri tahu beliau.',
      },
      verifikasi: {
        detail: 'Mampir ke warung atau telepon nomor lamanya',
        level: 'aman',
        judul: 'Tepat, tanya langsung ke orangnya',
        isi: 'Dalam satu menit kamu tahu jawabannya, dan Bu Tini bisa memperingatkan pelanggan lain.',
      },
      lapor: {
        detail: 'Laporkan nomornya ke aduannomor.id',
        level: 'aman',
        judul: 'Bagus, nomornya dilaporkan',
        isi: 'Jangan lupa kabari Bu Tini juga bahwa ada orang yang memakai nama warungnya.',
      },
    },
  },
  {
    id: 'otp',
    modus: 'SMS kode OTP sungguhan',
    asli: true,
    latar: 'Kamu baru saja menekan tombol bayar untuk sepatu Rp240.000 di aplikasi belanja.',
    damai: [{ jenis: 'tenang', label: 'Kode OTP', teks: 'Bank mengirim kode ke ponselmu, dan kodenya tetap di sana. Tidak ada yang keluar selama kamu tidak membagikannya.' }],
    pengirim: 'Bank Arunika',
    nomor: 'ARUNIKA',
    inisial: 'A',
    kanal: 'SMS',
    jam: '17.05',
    pesan: [
      '[[1|Kode OTP 000000 untuk pembayaran Rp240.000 di Toko Langkah.]] Berlaku 5 menit.',
      '[[2|JANGAN BERIKAN kode ini kepada siapa pun, termasuk petugas bank.]] [[3|Bukan transaksi Anda? Telepon nomor di balik kartu.]]',
    ],
    tanda: [
      { judul: 'Kamu sendiri yang memintanya', isi: 'Kodenya datang tepat setelah kamu menekan bayar, dan jumlahnya cocok. Jangan hanya melihat nama pengirim, karena nama itu bisa dipalsukan.' },
      { judul: 'Melarangmu membagikan kode', isi: 'Pesan asli menyuruhmu merahasiakan kode. Penipu menyuruhmu mengirimkannya.' },
      { judul: 'Mengarahkan ke nomor resmi', isi: 'Tidak ada tautan. Kamu diminta menelepon nomor yang sudah tercetak di kartumu.' },
    ],
    pilihan: {
      klik: {
        label: 'Pakai kodenya',
        detail: 'Ketik sendiri di halaman pembayaran tadi',
        level: 'aman',
        judul: 'Tepat, kode dipakai di tempatnya',
        isi: 'OTP aman selama kamu sendiri yang mengetiknya, di halaman yang kamu buka sendiri.',
      },
      balas: {
        label: 'Teruskan kodenya',
        detail: 'Kirim ke penjual supaya cepat diproses',
        level: 'bahaya',
        judul: 'Pesannya asli, tapi kodemu bocor',
        isi: 'Penjual tidak pernah membutuhkan OTP-mu. Begitu kode berpindah tangan, orang lain bisa menyetujui transaksi atas namamu.',
        alur: [
          { jenis: 'data', label: 'Kode OTP', teks: 'Kode yang kamu teruskan kini dipegang orang lain.' },
          { jenis: 'uang', label: 'Rp1.900.000', teks: 'Kode itu dipakai untuk menyetujui transaksi yang bukan milikmu.', rugi: 1900000 },
        ],
      },
      abaikan: {
        detail: 'Biarkan kodenya kedaluwarsa',
        level: 'cukup',
        judul: 'Aman, hanya pembayarannya yang batal',
        isi: 'Tidak ada yang hilang. Kamu tinggal mengulang pembayaran kalau masih mau membeli sepatunya.',
      },
      verifikasi: {
        detail: 'Cocokkan jumlah dan nama toko sebelum memakainya',
        level: 'aman',
        judul: 'Tepat, baca dulu baru pakai',
        isi: 'Kalau jumlah atau nama tokonya berbeda, jangan pakai kodenya dan telepon bank.',
      },
      lapor: {
        detail: 'Laporkan sebagai penipuan',
        level: 'kurang',
        judul: 'Ini pesan asli dari bank',
        isi: 'Kamu yang memicunya saat membayar. Yang perlu dilaporkan adalah orang yang meminta kode itu darimu.',
      },
    },
  },
  {
    id: 'diretas',
    modus: 'Akun teman diretas, minta pulsa',
    pengirim: 'Dewi (teman SMA)',
    nomor: 'Tersimpan di kontakmu',
    inisial: 'D',
    kanal: 'Chat',
    jam: '19.26',
    pesan: [
      'Lagi sibuk nggak? [[1|Tolong belikan pulsa Rp200.000]] ke [[2|08xx-0000-3390]] dong. Nanti malam aku ganti.',
      '[[3|Jangan telepon dulu ya, aku lagi rapat.]]',
      'Sekalian dukung keponakanku lomba menggambar di [[4|dukung-lomba.contoh]], tinggal masuk pakai nomormu.',
    ],
    tanda: [
      { judul: 'Mendadak minta uang atau pulsa', isi: 'Nama dan fotonya memang milik Dewi, tetapi yang mengetik belum tentu Dewi.' },
      { judul: 'Pulsanya untuk nomor lain', isi: 'Kalau untuk Dewi, kenapa nomornya bukan nomor Dewi?' },
      { judul: 'Melarangmu menelepon', isi: 'Suara akan membongkar kebohongannya. Larangan ini justru alasan untuk menelepon.' },
      { judul: 'Tautan yang meminta nomor ponsel', isi: 'Dengan cara inilah akun Dewi mungkin diambil alih. Berikutnya giliranmu.' },
    ],
    contohAksi: 'klik',
    pilihan: {
      klik: {
        detail: 'Bantu dukung lombanya, cuma sebentar',
        level: 'bahaya',
        judul: 'Akunmu menyusul akun Dewi',
        isi: 'Halaman lomba itu meminta nomor dan kode masuk. Dengan dua hal itu, akun chat-mu bisa dipakai orang lain.',
        alur: [
          { jenis: 'data', label: 'Kode masuk', teks: 'Nomor dan kode masuk akun chat-mu terkirim ke server penipu.' },
          { jenis: 'kendali', label: 'Akun diambil alih', teks: 'Kamu dikeluarkan dari akunmu sendiri.' },
          { jenis: 'sebar', label: 'Minta pulsa', teks: 'Semua kontakmu menerima pesan yang sama, kali ini atas namamu.' },
        ],
      },
      balas: {
        detail: '“Oke, aku belikan sekarang”',
        level: 'bahaya',
        judul: 'Pulsanya bukan untuk Dewi',
        isi: 'Pulsa yang sudah terkirim sulit ditarik kembali. Sekali berhasil, penipu akan minta lagi.',
        alur: [
          { jenis: 'uang', label: 'Rp200.000', teks: 'Pulsa terkirim ke nomor milik penipu.', rugi: 200000 },
          { jenis: 'uang', label: 'Rp500.000', teks: 'Tak lama kemudian “Dewi” butuh lagi, dan jumlahnya lebih besar.', rugi: 500000 },
        ],
      },
      abaikan: {
        detail: 'Nanti saja, lagi sibuk',
        level: 'cukup',
        judul: 'Kamu selamat, Dewi belum',
        isi: 'Uangmu aman. Tetapi akun Dewi masih dipakai orang lain, dan mungkin ia belum tahu.',
      },
      verifikasi: {
        detail: 'Telepon Dewi sekarang juga',
        level: 'aman',
        judul: 'Tepat, suaranya tidak bisa bohong semudah itu',
        isi: 'Dewi jadi tahu akunnya diambil alih dan bisa segera memulihkannya. Kalau tidak diangkat, tanya lewat teman lain.',
      },
      lapor: {
        detail: 'Laporkan nomor pulsanya dan kabari teman lain',
        level: 'aman',
        judul: 'Bagus, kamu menghentikan penyebarannya',
        isi: 'Laporkan nomor tujuan pulsa ke aduannomor.id, lalu beri tahu teman-teman supaya tidak ada yang mengirim uang.',
      },
    },
  },
]

/** Adegan pendek saat pemain menahan serangan. */
export const TAHAN: Langkah[] = [
  { jenis: 'tahan', label: 'Tertahan', teks: 'Pesannya berhenti di perisaimu. Data dan uangmu tetap di ponselmu.' },
]

/** Isi pesan tanpa penanda sorotan. */
export const polos = (t: string) => t.replace(/\[\[\d+\|(.*?)\]\]/g, '$1')

/** Pratinjau kotak masuk selalu diambil dari pesan pertama, jadi tidak bisa berbeda dengan isinya. */
export function cuplikan(s: Skenario): string {
  const t = polos(s.pesan[0])
  return t.length <= 72 ? t : t.slice(0, t.lastIndexOf(' ', 72)) + '…'
}

/** Huruf awal dikecilkan untuk tengah kalimat, kecuali singkatan seperti SMS atau PIN. */
export const kecilkan = (t: string) => (/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1))

/** Kerugian dipisah: rupiah hanya dari langkah uang, data curian disebut sendiri. */
export function kerugian(alur: Langkah[][]) {
  const uang = alur.map((a) => a.reduce((n, l) => n + (l.rugi ?? 0), 0))
  const data = alur.flatMap((a) => a.filter((l) => l.jenis === 'data').map((l) => l.label))
  return { rupiah: uang.reduce((a, b) => a + b, 0), pesanUang: uang.filter((n) => n > 0).length, data: [...new Set(data)] }
}

export const rupiah = (n: number) => 'Rp' + n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')

export interface Pangkat { nama: string; isi: string }
export function pangkat(skor: number): Pangkat {
  if (skor >= 90) return { nama: 'Kebal Tipu', isi: 'Kamu memeriksa dulu, baru bertindak. Ajari satu orang di rumah cara yang sama.' }
  if (skor >= 70) return { nama: 'Waspada', isi: 'Kebiasaanmu sudah baik. Tinggal biasakan memeriksa lewat kanal resmi dan melapor.' }
  if (skor >= 40) return { nama: 'Masih Bisa Kena', isi: 'Beberapa pesan berhasil menjebakmu. Baca lagi tanda bahayanya, lalu coba ulang.' }
  return { nama: 'Rawan Tertipu', isi: 'Tenang, ini cuma latihan. Lebih baik salah di sini daripada di ponselmu yang asli.' }
}

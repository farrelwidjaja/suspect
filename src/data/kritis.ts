import type { Bahasa } from '../lib/bahasa.ts'

/** Tiga lapis penjelasan setelah pemain menjawab: siasatnya, cara memastikannya, dan apa yang dilakukan kalau sudah telanjur. */
export interface Kritis { kenapa: string; cara: string[]; telanjur: string[] }

export const KRITIS: Record<Bahasa, Record<string, Kritis>> = {
  id: {
    undangan: {
      kenapa: 'Undangan nikah membuat orang merasa tidak enak kalau tidak membukanya. Penipu juga butuh kamu yang menekan tombol pasang, karena Android tidak memasang aplikasi dari chat tanpa persetujuanmu.',
      cara: ['Baca huruf paling belakang nama berkasnya. Kalau .apk, itu aplikasi, apa pun nama di depannya.', 'Tanya siapa yang menikah lewat nomor keluarga yang sudah kamu simpan.', 'Minta undangannya dikirim ulang sebagai gambar. Undangan sungguhan bisa, aplikasi pengintai tidak.'],
      telanjur: ['Nyalakan mode pesawat supaya aplikasinya tidak bisa mengirim apa-apa lagi.', 'Telepon bank dari ponsel lain, minta akses rekeningmu ditahan, lalu ganti semua kata sandi dari perangkat lain.', 'Hapus aplikasinya. Kalau ragu masih ada sisanya, kembalikan ponsel ke setelan pabrik.'],
    },
    kurir: {
      kenapa: 'Hampir semua orang sedang menunggu paket, jadi pesan yang sama cocok untuk siapa saja. Angka Rp12.000 dipilih karena orang malas memeriksa jumlah sekecil itu.',
      cara: ['Cari pesananmu di aplikasi belanja. Tagihan yang benar selalu terlihat di sana.', 'Minta nomor resinya, lalu cek sendiri di situs kurir yang kamu ketik sendiri.', 'Baca alamat tautannya dari belakang. Pemilik situs ada tepat sebelum garis miring pertama.'],
      telanjur: ['Blokir kartumu lewat aplikasi bank, sekarang juga. Data kartu bisa dipakai berkali-kali.', 'Jangan masukkan OTP apa pun yang datang sesudahnya, walau tertulis untuk pembatalan.', 'Simpan tangkapan layarnya, lalu lapor ke iasc.ojk.go.id kalau ada uang yang keluar.'],
    },
    bank: {
      kenapa: 'Penipu sudah memasukkan nomormu di aplikasi bank dan tinggal butuh satu kode. Cerita soal transaksi asing membuatmu merasa sedang menyelamatkan uang, padahal kamu sedang menyerahkan kuncinya.',
      cara: ['Tutup chatnya. Telepon nomor di balik kartu ATM-mu, bukan nomor di pesan.', 'Buka aplikasi bank dan lihat mutasinya. Kalau transaksinya tidak ada, ceritanya bohong.', 'Baca SMS OTP sampai habis. Isinya menyebut untuk apa kode itu dipakai.'],
      telanjur: ['Telepon bank saat itu juga dan minta akses serta rekeningmu diblokir.', 'Ganti PIN dan kata sandi lewat aplikasi resmi, dari perangkat yang kamu yakini aman.', 'Lapor ke iasc.ojk.go.id atau telepon 157. Makin cepat, makin besar peluang dananya ditahan.'],
    },
    undian: {
      kenapa: 'Kabar gembira mematikan rasa curiga sama kuatnya dengan rasa takut. Pajak Rp500.000 terasa murah kalau dibandingkan dengan mobil, jadi otakmu menghitung untung, bukan risiko.',
      cara: ['Ingat lagi: kapan kamu ikut undian ini? Kalau tidak pernah, berhenti di situ.', 'Cari pengumuman pemenangnya di situs resmi yang kamu ketik sendiri.', 'Cek nomor rekeningnya di cekrekening.id sebelum mengirim uang sepeser pun.'],
      telanjur: ['Berhenti membayar. Biaya berikutnya tidak akan mengembalikan yang pertama.', 'Hubungi bankmu, laporkan transfernya, dan minta dananya ditelusuri.', 'Foto KTP-mu bisa disalahgunakan. Waspadai tagihan pinjaman yang tidak pernah kamu ajukan.'],
    },
    pinjol: {
      kenapa: 'Sasarannya orang yang sedang terdesak dan malu bercerita. Izin kontak diminta di awal karena itulah jaminan mereka: bukan uangmu, melainkan rasa malumu.',
      cara: ['Tanyakan nama pemberi pinjamannya ke Kontak OJK 157 sebelum memasang apa pun.', 'Pasang aplikasi hanya dari toko resmi, lalu baca siapa pengembangnya.', 'Tolak kalau diminta membayar sebelum pinjaman cair. Pemberi pinjaman yang sah memotongnya dari pinjaman.'],
      telanjur: ['Cabut izin kontak dan galeri di pengaturan ponsel, lalu hapus aplikasinya.', 'Beri tahu kontak terdekatmu lebih dulu, supaya ancaman mereka kehilangan tenaga.', 'Simpan semua bukti ancaman dan laporkan ke Kontak OJK 157 serta polisi.'],
    },
    resi: {
      kenapa: 'Penipu suka menyamar jadi kurir karena pesan seperti ini datang setiap hari. Bedanya ada pada akhirnya: yang asli memberi kabar, yang palsu meminta sesuatu.',
      cara: ['Cocokkan nomor resi dan nama toko dengan pesanan di aplikasi belanja.', 'Lihat akhiran lampirannya. Foto berakhiran .jpg atau .png, bukan .apk.', 'Perhatikan permintaannya. Selama tidak ada uang, kode, atau tautan, risikonya kecil.'],
      telanjur: ['Kalau suatu hari kurirnya meminta biaya tambahan, jangan bayar. Cek dulu di aplikasi.', 'Kalau lampirannya ternyata .apk dan sudah terpasang, nyalakan mode pesawat dan telepon bankmu.'],
    },
    loker: {
      kenapa: 'Tugas pertama biasanya benar-benar dibayar. Itu modal penipu untuk membeli kepercayaanmu, supaya setoran berikutnya terasa aman walau jumlahnya berlipat.',
      cara: ['Cari lowongannya di situs resmi perusahaan yang kamu ketik sendiri.', 'Tanyakan nama perusahaan, alamat, dan kontrak tertulisnya. Penipu biasanya mengelak.', 'Pakai satu aturan: begitu pelamar diminta menyetor, tutup percakapannya.'],
      telanjur: ['Berhenti menyetor, sebesar apa pun komisi yang tertulis di layar.', 'Kumpulkan bukti transfer dan nomor rekening, lalu lapor ke bank dan iasc.ojk.go.id.', 'Hati-hati dengan orang yang menawarkan jasa mengembalikan uangmu. Itu penipuan kedua.'],
    },
    investasi: {
      kenapa: 'Grup yang ramai memberi rasa aman palsu: kalau banyak orang ikut, masa semuanya salah? Padahal anggota lain bisa jadi rekan penipu, dan pembayaran awal diambil dari uang anggota baru.',
      cara: ['Tanyakan izin pengelolanya ke Kontak OJK 157, bukan ke admin grup.', 'Hitung janjinya. Untung 50 persen seminggu berarti uangmu berlipat lebih dari tujuh kali dalam lima minggu. Tidak ada usaha yang begitu.', 'Coba tanya risikonya di grup. Kalau kamu langsung dikeluarkan, kamu sudah dapat jawabannya.'],
      telanjur: ['Jangan bayar “biaya penarikan”. Itu cara mengambil uangmu sekali lagi.', 'Laporkan rekening tujuannya ke bank dan iasc.ojk.go.id secepatnya.', 'Kabari orang yang pernah kamu ajak supaya mereka ikut berhenti.'],
    },
    jualbeli: {
      kenapa: 'Penjual ingin barangnya laku, jadi pembeli yang cepat setuju terasa seperti rezeki. Alasan kelebihan bayar membalik posisi: kini kamu yang merasa berutang.',
      cara: ['Buka mutasi di aplikasi bankmu sendiri. Uang yang belum tercatat berarti belum ada.', 'Selesaikan transaksi di dalam aplikasi jual beli, bukan lewat chat pribadi.', 'Kalau memang ada kelebihan, kembalikan hanya ke rekening pengirimnya.'],
      telanjur: ['Tahan barangnya dan jangan serahkan ke kurir yang ia kirim.', 'Kalau kamu sempat mengetik kata sandi bank di tautannya, ganti sekarang dan telepon bankmu.', 'Laporkan rekeningnya ke cekrekening.id dan akunnya ke aplikasi jual beli.'],
    },
    qris: {
      kenapa: 'Kode QR tidak bisa dibaca mata, jadi orang percaya pada tempelannya. Jumlahnya kecil supaya tidak ada yang mengeluh, tetapi pelanggannya banyak.',
      cara: ['Baca nama penerima di layar sebelum menekan bayar. Itu satu-satunya bagian yang tidak bisa ditutup stiker.', 'Tanyakan perubahan kode bayar langsung ke orangnya atau lewat nomor lama.', 'Kalau namanya berbeda, minta bayar tunai dulu.'],
      telanjur: ['Hubungi aplikasi pembayaranmu dan laporkan transaksinya, lengkap dengan nomor referensi.', 'Beri tahu pemilik warung supaya pelanggan lain tidak ikut tertipu.', 'Simpan gambar kodenya sebagai bukti, jangan diteruskan ke siapa pun.'],
    },
    otp: {
      kenapa: 'OTP adalah kunci terakhir sebelum uang berpindah. Penipu tidak bisa membuat kode ini, jadi mereka mengarang cerita supaya kamu yang membacakannya.',
      cara: ['Tanya diri sendiri: apakah aku baru saja menekan sesuatu yang memicu kode ini?', 'Cocokkan jumlah dan nama toko di pesan dengan yang ada di layar pembayaran.', 'Ketik kodenya hanya di halaman yang kamu buka sendiri.'],
      telanjur: ['Kalau kodenya sempat kamu berikan, telepon bank saat itu juga lewat nomor di balik kartu.', 'Kalau OTP datang tanpa kamu minta, jangan dipakai. Ganti kata sandi akunmu karena ada yang mencoba masuk.'],
    },
    diretas: {
      kenapa: 'Penipu meminjam kepercayaan yang sudah kamu bangun bertahun-tahun dengan Dewi. Larangan menelepon ada karena suara adalah satu hal yang tidak bisa mereka pinjam semudah foto profil.',
      cara: ['Telepon Dewi lewat panggilan biasa, bukan lewat chat yang sama.', 'Tanyakan hal yang hanya kalian berdua tahu.', 'Lihat nomor tujuan pulsanya. Kalau bukan nomor Dewi, berhenti.'],
      telanjur: ['Kalau akunmu diambil alih, daftarkan lagi nomormu di aplikasi chat itu untuk mengeluarkan penipunya.', 'Nyalakan verifikasi dua langkah supaya kode saja tidak cukup untuk masuk.', 'Umumkan di status dan grup bahwa akunmu sempat diretas, jadi jangan ada yang mengirim uang.'],
    },
  },
  en: {
    undangan: {
      kenapa: 'A wedding invitation makes people feel rude for not opening it. The scammer also needs you to press install, because Android does not install an app from a chat without your approval.',
      cara: ['Read the very end of the file name. If it says .apk, it is an app, whatever comes before it.', 'Ask who is getting married through a family number you have already saved.', 'Ask them to resend it as a picture. A real invitation can be, a spying app cannot.'],
      telanjur: ['Turn on flight mode so the app cannot send anything more.', 'Call your bank from another phone, ask them to freeze access, then change every password from another device.', 'Delete the app. If you are not sure it is all gone, reset the phone to factory settings.'],
    },
    kurir: {
      kenapa: 'Almost everyone is waiting for a parcel, so the same message fits anyone. Rp12,000 was chosen because people do not bother to check an amount that small.',
      cara: ['Look for your order in the shopping app. A real charge always shows up there.', 'Ask for the tracking number, then check it on the courier’s website that you typed in yourself.', 'Read the link from the back. The owner of the site is written right before the first single slash.'],
      telanjur: ['Block your card in the bank’s app right now. Card details can be used again and again.', 'Do not enter any code that arrives afterwards, even if it says it is for a cancellation.', 'Keep screenshots, then report to iasc.ojk.go.id if any money has left.'],
    },
    bank: {
      kenapa: 'The scammer has already entered your number in the bank’s app and needs just one code. The story about a strange transaction makes you feel you are saving your money while you hand over the key.',
      cara: ['Close the chat. Call the number on the back of your card, not the one in the message.', 'Open the bank’s app and look at your transactions. If it is not there, the story is a lie.', 'Read the whole one-time code message. It says what the code is for.'],
      telanjur: ['Call the bank immediately and ask them to block your access and your account.', 'Change your PIN and password in the official app, from a device you trust.', 'Report to iasc.ojk.go.id or call 157. The sooner you do, the better the chance the money can be held.'],
    },
    undian: {
      kenapa: 'Good news switches off suspicion as well as fear does. A Rp500,000 tax feels cheap next to a car, so your mind counts the gain instead of the risk.',
      cara: ['Think back: when did you enter this draw? If you never did, stop there.', 'Look for the list of winners on the official website that you typed in yourself.', 'Check the account number on cekrekening.id before you send a single rupiah.'],
      telanjur: ['Stop paying. The next fee will not bring back the first one.', 'Contact your bank, report the transfer and ask them to trace it.', 'Your ID card photo can be misused. Watch for bills from loans you never asked for.'],
    },
    pinjol: {
      kenapa: 'They aim at people who are desperate and too ashamed to talk about it. They ask for your contacts first because that is their collateral: not your money, but your embarrassment.',
      cara: ['Ask Kontak OJK 157 about the lender’s name before you install anything.', 'Install apps only from the official store, and read who the developer is.', 'Refuse to pay before the loan arrives. A legitimate lender deducts its fee from the loan.'],
      telanjur: ['Remove the contacts and gallery permission in your phone settings, then delete the app.', 'Tell the people closest to you first, so the threats lose their power.', 'Keep every threat as evidence and report it to Kontak OJK 157 and the police.'],
    },
    resi: {
      kenapa: 'Scammers like to pose as couriers because messages like this arrive every day. The difference is in how it ends: a real one tells you something, a fake one asks for something.',
      cara: ['Match the tracking number and shop name with the order in your shopping app.', 'Look at how the attachment ends. A photo ends in .jpg or .png, not .apk.', 'Notice what it asks for. As long as there is no money, code or link, the risk is small.'],
      telanjur: ['If a courier ever asks for an extra fee, do not pay. Check in the app first.', 'If an attachment turns out to be an .apk and it is already installed, turn on flight mode and call your bank.'],
    },
    loker: {
      kenapa: 'The first task often really is paid. That is what the scammer spends to buy your trust, so the next deposit feels safe even though it is many times larger.',
      cara: ['Look for the vacancy on the company’s official website that you typed in yourself.', 'Ask for the company name, address and a written contract. Scammers usually dodge the question.', 'Use one rule: the moment an applicant is asked to pay, end the conversation.'],
      telanjur: ['Stop depositing, however large the commission on the screen looks.', 'Collect the transfer receipts and account numbers, then report to your bank and iasc.ojk.go.id.', 'Beware of anyone who offers to get your money back for a fee. That is the second scam.'],
    },
    investasi: {
      kenapa: 'A busy group gives a false sense of safety: if so many people joined, surely they are not all wrong? But the other members may be working with the scammer, and early payouts come from new members’ money.',
      cara: ['Ask Kontak OJK 157 about the organiser’s licence, not the group admin.', 'Do the maths. Fifty percent a week would multiply your money more than seven times in five weeks. No business does that.', 'Ask about the risk in the group. If they remove you, you have your answer.'],
      telanjur: ['Do not pay a “withdrawal fee”. It is a way to take your money once more.', 'Report the receiving account to your bank and iasc.ojk.go.id as soon as you can.', 'Tell the people you invited, so they can stop as well.'],
    },
    jualbeli: {
      kenapa: 'A seller wants the item gone, so a buyer who agrees quickly feels like good luck. The overpayment story turns the tables: now you are the one who feels in debt.',
      cara: ['Open the transactions in your own bank’s app. Money that is not listed is not there.', 'Finish the deal inside the marketplace app, not in a private chat.', 'If there really is an overpayment, send it back only to the account it came from.'],
      telanjur: ['Hold on to the item and do not hand it to a courier they send.', 'If you typed your bank password on their link, change it now and call your bank.', 'Report the account to cekrekening.id and the profile to the marketplace.'],
    },
    qris: {
      kenapa: 'People cannot read a QR code by eye, so they trust whatever is stuck on the counter. The amounts are small so nobody complains, but there are many customers.',
      cara: ['Read the recipient’s name on your screen before you press pay. It is the one part a sticker cannot cover.', 'Ask the person directly, or call their old number, about any change of payment code.', 'If the name is different, offer to pay in cash for now.'],
      telanjur: ['Contact your payment app and report the transaction with its reference number.', 'Tell the shop owner, so other customers are not caught too.', 'Keep the picture of the code as evidence, and do not forward it to anyone.'],
    },
    otp: {
      kenapa: 'A one-time code is the last key before money moves. Scammers cannot create this code, so they invent a story that makes you read it out to them.',
      cara: ['Ask yourself: did I just press something that triggered this code?', 'Match the amount and shop name in the message with your payment screen.', 'Type the code only on a page you opened yourself.'],
      telanjur: ['If you gave the code away, call your bank immediately on the number on the back of your card.', 'If a code arrives that you did not ask for, do not use it. Change your password, because someone is trying to get in.'],
    },
    diretas: {
      kenapa: 'The scammer borrows the trust you built with Dewi over many years. You are told not to call because a voice is one thing they cannot borrow as easily as a profile photo.',
      cara: ['Call Dewi with an ordinary phone call, not through the same chat.', 'Ask something only the two of you know.', 'Look at the number the credit goes to. If it is not Dewi’s, stop.'],
      telanjur: ['If your account is taken over, register your number in the chat app again to push the scammer out.', 'Turn on two-step verification, so a code alone is not enough to log in.', 'Post on your status and in your groups that you were hacked, so nobody sends money.'],
    },
  },
}

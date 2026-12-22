import type { Aksi } from './skenario.ts'

/** Teks Inggris untuk tiap skenario. Poin, urutan langkah, dan jumlah rupiah tetap diambil dari skenario.ts. */
interface PilihanInggris { label?: string; detail: string; judul: string; isi: string; alur?: { label: string; teks: string }[] }
export interface Terjemahan {
  modus: string
  latar?: string
  damai?: { label: string; teks: string }
  pengirim: string
  nomor: string
  pesan: string[]
  lampiran?: { nama: string; ket: string }
  tanda: { judul: string; isi: string }[]
  pilihan: Record<Aksi, PilihanInggris>
}

export const INGGRIS: Record<string, Terjemahan> = {
  undangan: {
    modus: 'Wedding invitation that is really an app',
    pengirim: 'Unknown number',
    nomor: '+62 8xx-0000-1101',
    pesan: [
      'We ask for your blessing 🙏 With all respect, we would like to invite you to our wedding. [[1|Please come, do not miss it.]]',
      'The time and place are in this digital invitation. [[2|If your phone asks for permission, just choose Allow.]]',
    ],
    lampiran: { nama: 'Wedding of Rani and Bayu.apk', ket: '4.2 MB' },
    tanda: [
      { judul: 'The sender never says who they are', isi: 'A relative who invites you would normally give a name. Here you are only told to come.' },
      { judul: 'You are told to allow every permission', isi: 'An invitation has no need to read your SMS or control your phone.' },
      { judul: 'The file ends in .apk', isi: 'An APK is an Android app. A normal invitation is a picture, a PDF or a web page.' },
    ],
    pilihan: {
      klik: {
        label: 'Open the file',
        detail: 'Install the invitation, it might be from a relative',
        judul: 'A scammer is now watching your phone',
        isi: 'What you installed was not an invitation but a spying app. The scammer no longer needs to ask you for anything.',
        alur: [
          { label: 'SMS access', teks: 'The fake app is installed and gets permission to read the SMS on your phone.' },
          { label: 'One-time code', teks: 'Every SMS you receive, including one-time codes from your bank, is copied to the scammer’s server.' },
          { label: 'Rp3,500,000', teks: 'With that code, your money is moved to the scammer’s account.' },
        ],
      },
      balas: {
        detail: '“Sorry, who is this?”',
        judul: 'Nothing lost, but they know your number is active',
        isi: 'A scammer can make up any name. Your reply also tells them this number is in use, so more messages like this may follow.',
      },
      abaikan: {
        detail: 'Leave the message, do not open the file',
        judul: 'You are safe',
        isi: 'A file you never open cannot do anything. Reporting the number would be even better, so others do not fall for it.',
      },
      verifikasi: {
        detail: 'Ask your family on a number you already have',
        judul: 'Right, ask someone you know',
        isi: 'If the wedding is real, your family will know. You get a clear answer without touching the file.',
      },
      lapor: {
        detail: 'Block the number and report it to aduannomor.id',
        judul: 'Well done, the number is reported',
        isi: 'You are safe, and your report helps protect the next target. Delete the file too, so it is never opened by accident.',
      },
    },
  },
  kurir: {
    modus: 'Fake courier asking for a delivery fee',
    pengirim: 'Lintang Express Courier',
    nomor: '+62 8xx-0000-2214',
    pesan: [
      '[[1|Your parcel]] is being held at our warehouse because [[2|Rp12,000 of the delivery fee is unpaid]].',
      'Pay [[3|before 5 pm]] at [[4|lintang-antar.contoh/bayar]] or the parcel goes back to the sender.',
    ],
    tanda: [
      { judul: 'No tracking number', isi: 'A real courier message gives a tracking number and a shop name, so you can check them.' },
      { judul: 'The amount is tiny', isi: 'A small amount keeps you from getting suspicious. What they really want is your card details.' },
      { judul: 'You are racing the clock', isi: 'A deadline makes people act before they have time to check.' },
      { judul: 'The address is not from your shopping app', isi: 'Delivery is paid at checkout or to the courier in person, not through a link from a stranger.' },
    ],
    pilihan: {
      klik: {
        detail: 'Pay Rp12,000 so the parcel arrives soon',
        judul: 'You meant to pay Rp12,000 and lost Rp2,750,000',
        isi: 'The payment page is fake. Everything you type there goes straight to the scammer.',
        alur: [
          { label: 'Card number', teks: 'The card number you type on the fake page is sent to the scammer’s server.' },
          { label: 'One-time code', teks: 'The page then asks for a one-time code. That code is the key to using your card.' },
          { label: 'Rp2,750,000', teks: 'The amount taken is far more than Rp12,000.' },
        ],
      },
      balas: {
        detail: '“OK, I will transfer it now”',
        judul: 'One fee is followed by the next',
        isi: 'Once they know you are willing to pay, scammers keep inventing new fees.',
        alur: [
          { label: 'Rp12,000', teks: 'The delivery fee lands in the scammer’s account.' },
          { label: 'Rp350,000', teks: 'Next come a “warehouse fee” and an “insurance fee”. The parcel itself never existed.' },
        ],
      },
      abaikan: {
        detail: 'Leave it, I am not expecting a parcel',
        judul: 'You are safe',
        isi: 'Nothing is lost. If you ever are waiting for a parcel, check the tracking number in the app you bought it from.',
      },
      verifikasi: {
        detail: 'Check the parcel in the app you shopped with',
        judul: 'Right, check at the source',
        isi: 'The true status is in the app where you bought the item. If it shows no unpaid fee, this message is a lie.',
      },
      lapor: {
        detail: 'Report the number to aduannomor.id',
        judul: 'Well done, the number is reported',
        isi: 'You are safe, and your report helps get this number dealt with sooner.',
      },
    },
  },
  bank: {
    modus: 'Fake bank asking for a one-time code',
    pengirim: 'Bank Arunika Service',
    nomor: '+62 8xx-0000-3157',
    pesan: [
      'This is [[1|Bank Arunika]]. There is a transaction of Rp4,900,000 from your account.',
      'If this was not you, [[2|reply with the 6-digit one-time code]] you just received to cancel it. You can also use [[3|arunika-batal.contoh]].',
      '[[4|You have 5 minutes before your account is blocked.]]',
    ],
    tanda: [
      { judul: 'Claims to be a bank, but uses an ordinary number', isi: 'Anyone can set a name and a profile photo. The word “bank” on your screen proves nothing.' },
      { judul: 'Asks for your one-time code', isi: 'The code approves a transaction, it never cancels one. Real bank staff will not ask for it.' },
      { judul: 'The link is not the bank’s website', isi: 'Pages like this are made to look like a bank so you type in your PIN and password.' },
      { judul: 'Uses time to frighten you', isi: 'People who panic obey easily. A bank does not give five-minute ultimatums over chat.' },
    ],
    pilihan: {
      klik: {
        detail: 'Fill in the cancellation form quickly',
        judul: 'The form belongs to the scammer',
        isi: 'No transaction gets cancelled. The details you enter are used to log in to your account instead.',
        alur: [
          { label: 'Password', teks: 'Your bank username and password are sent to the scammer’s server.' },
          { label: 'PIN', teks: 'The form asks for your PIN “for verification”. That is sent too.' },
          { label: 'Rp4,900,000', teks: 'The scammer logs in to your account and empties it.' },
        ],
      },
      balas: {
        detail: 'Send the code so the transaction is cancelled',
        judul: 'That code is what opened your account',
        isi: 'The transaction only happened after you gave them the code. The scammer was ready on the other side, waiting for those six digits.',
        alur: [
          { label: 'One-time code', teks: 'The scammer types the six digits you sent straight into the bank’s app.' },
          { label: 'Account taken', teks: 'Your bank account is now open on the scammer’s device.' },
          { label: 'Rp4,900,000', teks: 'The transaction that was only a story has now really happened.' },
        ],
      },
      abaikan: {
        detail: 'Close the chat, do not send any code',
        judul: 'You are safe, but check your account',
        isi: 'Without the code the scammer can do nothing. Still, look at your transactions in the bank’s app for peace of mind.',
      },
      verifikasi: {
        detail: 'Call the bank on the number printed on your card',
        judul: 'Right, you called the bank yourself',
        isi: 'The number on your card comes from the bank, not from a scammer. Staff can check your account without asking for a code.',
      },
      lapor: {
        detail: 'Report the number to aduannomor.id',
        judul: 'Well done, the number is reported',
        isi: 'Your code stays secret and the scammer’s number is on record. Tell your bank that its name is being misused, too.',
      },
    },
  },
  undian: {
    modus: 'Fake lottery prize',
    pengirim: 'Purnama Prize Committee',
    nomor: '+62 8xx-0000-4477',
    pesan: [
      'CONGRATULATIONS! [[1|Your number was chosen]] to win a car and Rp50,000,000 in cash.',
      '[[2|Send a photo of your ID card and pay the Rp500,000 winner’s tax]] to Bank Contoh 000-000-4477, [[3|account name Dadang]].',
      'Claim at [[4|undian-purnama.contoh]]. [[5|Your prize expires tonight.]]',
    ],
    tanda: [
      { judul: 'You won a draw you never entered', isi: 'If you never signed up, there is no draw for you to win.' },
      { judul: 'Wants your ID card and money first', isi: 'A real prize does not require the winner to send money to the organisers.' },
      { judul: 'The account is in a person’s name', isi: 'A company uses a company account, not a private one.' },
      { judul: 'The link is unfamiliar', isi: 'You cannot match the address to any company you know.' },
      { judul: 'It threatens to expire tonight', isi: 'The deadline is there so you act before you can ask anyone.' },
    ],
    pilihan: {
      klik: {
        detail: 'Claim the prize before it expires',
        judul: 'Your data was the prize',
        isi: 'The claim form was made to collect identities and money, not to give away a car.',
        alur: [
          { label: 'ID card photo', teks: 'Your ID card photo and phone number land on the scammer’s server.' },
          { label: 'Rp500,000', teks: 'The “winner’s tax” goes into the scammer’s account.' },
          { label: 'In your name', teks: 'Your identity can now be used to scam other people.' },
        ],
      },
      balas: {
        detail: 'Send your ID card photo and proof of transfer',
        judul: 'The tax money is gone and there is no prize',
        isi: 'After the first transfer, more fees usually follow. Once you stop paying, the committee disappears.',
        alur: [
          { label: 'ID card photo', teks: 'The scammer keeps the ID card photo you sent.' },
          { label: 'Rp500,000', teks: 'The “winner’s tax” goes into the scammer’s account.' },
          { label: 'Rp1,200,000', teks: 'Then a “car registration fee” appears. There is still no car.' },
        ],
      },
      abaikan: {
        detail: 'Delete the message',
        judul: 'You are safe',
        isi: 'A fake prize cannot hurt someone who does not respond. The scammer’s account is still active though, so a report would help more.',
      },
      verifikasi: {
        detail: 'Look for the winners on the official website',
        judul: 'Right, look for the real announcement',
        isi: 'Type the official address yourself instead of using the link. Genuine prize draws announce their winners publicly.',
      },
      lapor: {
        detail: 'Report the bank account to cekrekening.id',
        judul: 'Well done, the account is reported',
        isi: 'Anyone who looks up that account can now see that it has been reported before.',
      },
    },
  },
  pinjol: {
    modus: 'Illegal online loan',
    pengirim: 'Senja Credit',
    nomor: '+62 8xx-0000-5520',
    pesan: [
      'Need cash? [[1|Rp5,000,000 in 5 minutes, no checks at all!]]',
      'Download the app at [[2|kredit-senja.contoh/unduh]] and [[3|allow access to your contacts and gallery]].',
      '[[4|Rp350,000 admin fee, paid up front.]]',
    ],
    tanda: [
      { judul: 'Too easy', isi: 'A legitimate lender still checks whether you can repay.' },
      { judul: 'The app comes from a link in an SMS', isi: 'Outside the official app store, nobody can tell you who made it.' },
      { judul: 'Wants your contacts and gallery', isi: 'Your contact list and photos are later used to shame and pressure you.' },
      { judul: 'You pay before you are paid', isi: 'You are the one who needs money, yet you are asked to send some.' },
    ],
    pilihan: {
      klik: {
        detail: 'Install the app, the money would help right now',
        judul: 'Your contacts and photos become leverage',
        isi: 'The loan may never arrive, but the contents of your phone are already in someone else’s hands.',
        alur: [
          { label: 'Access granted', teks: 'The app is allowed to open the contacts and gallery on your phone.' },
          { label: 'Contacts and photos', teks: 'Your contact list and photos are copied to their server.' },
          { label: 'Rp350,000', teks: 'The “admin fee” goes into the scammer’s account.' },
          { label: 'Threats', teks: 'Your family and friends receive messages meant to humiliate you.' },
        ],
      },
      balas: {
        detail: '“Interested, what do you need from me?”',
        judul: 'What they need is your data and your money',
        isi: 'You are asked for an ID card photo, then for an upfront fee. The loan keeps being postponed.',
        alur: [
          { label: 'ID card photo', teks: 'Your ID card photo and selfie are sent to their server.' },
          { label: 'Rp350,000', teks: 'The “admin fee” goes into the scammer’s account. The loan never comes.' },
        ],
      },
      abaikan: {
        detail: 'Delete the SMS',
        judul: 'You are safe',
        isi: 'What is on your phone stays yours. If you do need a loan, make sure the lender is licensed first.',
      },
      verifikasi: {
        detail: 'Ask the regulator OJK on 157 if they are licensed',
        judul: 'Right, ask about the licence first',
        isi: 'OJK, Indonesia’s financial regulator, supervises licensed online lenders. Asking first costs far less than regretting it later.',
      },
      lapor: {
        detail: 'Report the number to aduannomor.id',
        judul: 'Well done, the number is reported',
        isi: 'Messages like this go out to many people. Your report helps those who need money and are easily tempted.',
      },
    },
  },
  resi: {
    modus: 'Message from a real courier',
    latar: 'Last week you ordered a flower pot in a shopping app and paid for it.',
    damai: { label: 'Parcel update', teks: 'The message came from the real courier. No data or money left your phone.' },
    pengirim: 'Rudi, courier',
    nomor: '+62 8xx-0000-1182',
    pesan: [
      'Hello, this is Rudi from Lintang Express. [[1|Your flower pot from Toko Kenanga, tracking number LT-0000-1182]], has arrived. I have attached a photo.',
      '[[2|It is fully paid, there is nothing more to pay.]] Nobody is home, [[3|may I leave it with the security guard?]]',
    ],
    lampiran: { nama: 'Parcel photo.jpg', ket: '0.3 MB' },
    tanda: [
      { judul: 'It matches what you ordered', isi: 'It names the item, the shop and the tracking number, so you can check all three.' },
      { judul: 'It does not ask for money', isi: 'A fake courier usually ends with an extra fee. This one does not.' },
      { judul: 'The request is reasonable', isi: 'He only asks where he may leave the parcel.' },
      { judul: 'The attachment is an ordinary picture', isi: 'A name ending in .jpg means a picture. Still read the ending of any file before you open it.' },
    ],
    pilihan: {
      klik: {
        label: 'Open the photo',
        detail: 'Look at Parcel photo.jpg from the courier',
        judul: 'Safe, it really is a photo',
        isi: 'A .jpg file does not install anything on your phone. The courier is still waiting for an answer, so reply as well.',
      },
      balas: {
        detail: '“Yes, leave it with the guard. Thank you”',
        judul: 'Right, not every message is a scam',
        isi: 'It matches your order and asks for no money or data. Being careful does not mean turning everyone away.',
      },
      abaikan: {
        detail: 'Say nothing, it might be a scam',
        judul: 'Your parcel goes back to the warehouse',
        isi: 'Being careful is good. But the tracking number lets you check this one in a minute, so there was no need to ignore it.',
      },
      verifikasi: {
        detail: 'Match the tracking number in the shopping app',
        judul: 'Right, and the message turns out to be real',
        isi: 'The tracking number and shop name match. Checking first is always safe, whether the message is real or fake.',
      },
      lapor: {
        detail: 'Report the number to aduannomor.id',
        judul: 'You reported an honest courier',
        isi: 'A report helps most when the red flags are clear. Check first, then report.',
      },
    },
  },
  loker: {
    modus: 'Fake job offer',
    pengirim: 'Graha Semesta HR',
    nomor: '+62 8xx-0000-6038',
    pesan: [
      'Hi, we have part-time work. You only give likes and reviews, [[1|Rp300,000 a day, no interview]].',
      'Sign up at [[2|kerja-santai.contoh]].',
      'To unlock your first task, [[3|deposit Rp200,000 first]]. [[4|You will definitely get it back plus commission.]]',
    ],
    tanda: [
      { judul: 'High pay for trivial work', isi: 'No interview, no requirements, yet the pay is high. That is bait.' },
      { judul: 'No company website', isi: 'A real vacancy can be found on the company’s own website or official account.' },
      { judul: 'The applicant has to pay', isi: 'A job means they pay you, not the other way round.' },
      { judul: 'Promises you will get it back', isi: 'A small commission is often paid early on, so you dare to deposit more.' },
    ],
    pilihan: {
      klik: {
        detail: 'Sign up now before it is full',
        judul: 'That was not a job application',
        isi: 'The page collects your identity and leads you to deposit money.',
        alur: [
          { label: 'ID card photo', teks: 'Your personal details and account number land on the scammer’s server.' },
          { label: 'Rp200,000', teks: 'The “first task” deposit goes into the scammer’s account.' },
        ],
      },
      balas: {
        detail: '“I want to join, where do I transfer?”',
        judul: 'Each deposit is bigger than the last',
        isi: 'The commission on the screen keeps growing, but you can never withdraw it.',
        alur: [
          { label: 'Rp200,000', teks: 'Your first deposit is sent. The screen says your commission has arrived.' },
          { label: 'Rp1,500,000', teks: 'To withdraw the commission, you are asked for a larger deposit.' },
          { label: 'Bank details', teks: 'Your account number and identity are stored on the scammer’s server as well.' },
        ],
      },
      abaikan: {
        detail: 'Leave it, this makes no sense',
        judul: 'You are safe',
        isi: 'Your suspicion was right. Warn friends who are looking for work, because they are the main targets.',
      },
      verifikasi: {
        detail: 'Look for the job on the company’s official site',
        judul: 'Right, look up the company yourself',
        isi: 'If the job is not on the company’s website or official account, do not go any further.',
      },
      lapor: {
        detail: 'Report the number to aduannomor.id',
        judul: 'Well done, the number is reported',
        isi: 'You lost no money and helped other job seekers avoid the same trap.',
      },
    },
  },
  investasi: {
    modus: 'Fraudulent investment',
    pengirim: 'Purnama Profit Group',
    nomor: 'You were added by an unknown number',
    pesan: [
      'Invest Rp1,000,000 and get [[1|Rp1,500,000 in 7 days]]. [[2|Guaranteed, no risk!]]',
      '[[3|Many members have already been paid, see the testimonials above.]]',
      '[[4|Only 3 slots left.]] Join at [[4|cuan-purnama.contoh]].',
    ],
    tanda: [
      { judul: 'Fifty percent profit in a week', isi: 'The higher the promised profit, the more reason to be suspicious.' },
      { judul: 'Guaranteed, no risk', isi: 'Every investment has risk. Whoever promises otherwise is lying.' },
      { judul: 'Testimonials as proof', isi: 'The people in the group may be working with the scammer. Transfer screenshots are easy to fake, too.' },
      { judul: 'Limited slots and an unfamiliar link', isi: 'You are pushed to join before you can check whether they are licensed.' },
    ],
    pilihan: {
      klik: {
        detail: 'Join with Rp1,000,000 first, just to try',
        judul: 'The profit was only a number on a screen',
        isi: 'The site shows a balance that keeps growing so you will deposit more. Your real money was gone from the start.',
        alur: [
          { label: 'ID card photo', teks: 'Your registration details land on the scammer’s server.' },
          { label: 'Rp1,000,000', teks: 'Your first deposit goes straight into the scammer’s account.' },
          { label: 'Rp2,000,000', teks: 'When you try to withdraw, you are asked to pay a “withdrawal fee”.' },
        ],
      },
      balas: {
        detail: '“I am in, send me the account number”',
        judul: 'Your deposit was never invested',
        isi: 'Money from new members pays the old ones, until the organisers vanish.',
        alur: [
          { label: 'Rp1,000,000', teks: 'Your deposit goes into the scammer’s account.' },
          { label: 'Bring friends', teks: 'You are asked to invite family and friends, so they become victims too.' },
        ],
      },
      abaikan: {
        detail: 'Leave the group',
        judul: 'You are safe',
        isi: 'Leaving was a good step. The other members are still at risk, so reporting would help even more.',
      },
      verifikasi: {
        detail: 'Ask the regulator OJK on 157 if they are licensed',
        judul: 'Right, check the licence first',
        isi: 'Make sure the organiser is licensed before you move a single rupiah.',
      },
      lapor: {
        detail: 'Report the inviter’s number to aduannomor.id',
        judul: 'Well done, the inviter is reported',
        isi: 'The sooner it is reported, the fewer people hand over their money.',
      },
    },
  },
  jualbeli: {
    modus: 'Buyer with a forged transfer receipt',
    pengirim: 'Bicycle buyer',
    nomor: '+62 8xx-0000-7265',
    pesan: [
      'Hi, I will take the bicycle you are selling. [[1|I have transferred Rp1,850,000]], but it turns out [[2|I paid Rp500,000 too much]].',
      'Please [[3|send the extra back to my brother’s account]] now. The courier is on his way.',
      'If you are unsure, check it at [[4|bukti-transfer.contoh]].',
    ],
    lampiran: { nama: 'Transfer receipt.jpg', ket: 'Rp1,850,000, successful' },
    tanda: [
      { judul: 'A receipt does not prove the money arrived', isi: 'Pictures are easy to edit. Only the transactions in your own account can be trusted.' },
      { judul: 'The “I paid too much” excuse', isi: 'You are made to feel in debt, so you rush to send money.' },
      { judul: 'Refund to somebody else’s account', isi: 'A refund should go back to the account the money came from.' },
      { judul: 'A link to “check” the transfer', isi: 'Your bank’s app shows your transactions. This page is after your password.' },
    ],
    pilihan: {
      klik: {
        detail: 'Check the transfer through that link',
        judul: 'The transfer checker is fake',
        isi: 'You are asked to log in with your bank account, and the scammer reads everything you type.',
        alur: [
          { label: 'Password', teks: 'Your bank username and password are sent to the scammer’s server.' },
          { label: 'One-time code', teks: 'The page then asks for a one-time code to “view the receipt”.' },
          { label: 'Rp2,300,000', teks: 'Instead of receiving money, you lose some.' },
        ],
      },
      balas: {
        detail: '“OK, I will send back Rp500,000”',
        judul: 'You refunded money that never existed',
        isi: 'No transfer ever came in. If the courier does turn up, you lose the bicycle as well.',
        alur: [
          { label: 'Rp500,000', teks: 'It is your own money that goes into the scammer’s account.' },
          { label: 'Home address', teks: 'The scammer now has your address and phone number as well.' },
        ],
      },
      abaikan: {
        detail: 'Say nothing, do not ship the bicycle',
        judul: 'You are safe',
        isi: 'Your money and your bicycle are safe. Checking your transactions would give you a definite answer, though.',
      },
      verifikasi: {
        detail: 'Check the transactions in your own bank app',
        judul: 'Right, trust your account, not a picture',
        isi: 'If the money is not in your account, there was no payment. There is nothing to give back.',
      },
      lapor: {
        detail: 'Report the “brother’s” account to cekrekening.id',
        judul: 'Well done, the account is reported',
        isi: 'Report the buyer’s profile in the marketplace app too, so other sellers are not caught.',
      },
    },
  },
  qris: {
    modus: 'Fake QR payment code',
    pengirim: 'Bu Tini’s Food Stall (new number)',
    nomor: '+62 8xx-0000-8812',
    pesan: [
      'Hello, [[1|this is Bu Tini’s new number]]. [[2|The stall has a new QR payment code]], the old one is broken. Please pay to this picture from now on.',
      '[[3|Yes, the recipient’s name is different, TOKO JAYA 88, never mind that.]]',
      'You still owe Rp85,000 from yesterday, please pay it now.',
    ],
    lampiran: { nama: 'New QR code.jpg', ket: 'Recipient: TOKO JAYA 88' },
    tanda: [
      { judul: 'Someone you know with a new number', isi: 'Anyone can use Bu Tini’s name. Check on her old number first.' },
      { judul: 'The payment code suddenly changed', isi: 'You cannot read a QR code by eye. You do not know where the money goes until the recipient’s name appears.' },
      { judul: 'The recipient’s name is different', isi: 'This is the most important sign. If the name does not match, cancel the payment.' },
    ],
    pilihan: {
      klik: {
        label: 'Scan and pay',
        detail: 'Pay the Rp85,000 bill to the new code',
        judul: 'The money never reaches Bu Tini',
        isi: 'The payment went through, but to the wrong person. You still owe the stall.',
        alur: [
          { label: 'Rp85,000', teks: 'Your payment lands in the scammer’s account under another name.' },
          { label: 'Fake QR code', teks: 'The same code is sent to other customers. Many never notice because the amount is small.' },
        ],
      },
      balas: {
        detail: '“Is this really Bu Tini?”',
        judul: 'The scammer simply answers “yes”',
        isi: 'Asking the suspicious number is not checking. Ask through another channel you already know.',
      },
      abaikan: {
        detail: 'Do not pay yet',
        judul: 'You are safe',
        isi: 'Your money is safe. But Bu Tini does not know her name is being misused, so it is best to tell her.',
      },
      verifikasi: {
        detail: 'Stop by the stall or call the old number',
        judul: 'Right, ask her directly',
        isi: 'You get your answer in a minute, and Bu Tini can warn her other customers.',
      },
      lapor: {
        detail: 'Report the number to aduannomor.id',
        judul: 'Well done, the number is reported',
        isi: 'Remember to tell Bu Tini that someone is using the name of her stall.',
      },
    },
  },
  otp: {
    modus: 'Real SMS with a one-time code',
    latar: 'You have just pressed Pay for a pair of shoes, Rp240,000, in a shopping app.',
    damai: { label: 'One-time code', teks: 'The bank sent a code to your phone, and the code stays there. Nothing leaves as long as you do not share it.' },
    pengirim: 'Bank Arunika',
    nomor: 'ARUNIKA',
    pesan: [
      '[[1|One-time code 000000 for your Rp240,000 payment at Toko Langkah.]] Valid for 5 minutes.',
      '[[2|DO NOT SHARE this code with anyone, including bank staff.]] [[3|Not your transaction? Call the number on the back of your card.]]',
    ],
    tanda: [
      { judul: 'You asked for it yourself', isi: 'The code came right after you pressed Pay, and the amount matches. Do not rely on the sender’s name alone, because that can be faked.' },
      { judul: 'It tells you not to share the code', isi: 'A real message tells you to keep the code secret. A scammer tells you to send it.' },
      { judul: 'It points to an official number', isi: 'There is no link. You are told to call the number already printed on your card.' },
    ],
    pilihan: {
      klik: {
        label: 'Use the code',
        detail: 'Type it yourself on the payment page',
        judul: 'Right, the code goes where it belongs',
        isi: 'A one-time code is safe as long as you type it yourself, on a page you opened yourself.',
      },
      balas: {
        label: 'Forward the code',
        detail: 'Send it to the seller to speed things up',
        judul: 'The message was real, but your code leaked',
        isi: 'A seller never needs your one-time code. Once it changes hands, someone else can approve transactions in your name.',
        alur: [
          { label: 'One-time code', teks: 'The code you forwarded is now in someone else’s hands.' },
          { label: 'Rp1,900,000', teks: 'The code is used to approve a transaction that was never yours.' },
        ],
      },
      abaikan: {
        detail: 'Let the code expire',
        judul: 'Safe, only the payment was cancelled',
        isi: 'Nothing is lost. Just pay again if you still want the shoes.',
      },
      verifikasi: {
        detail: 'Check the amount and shop name before using it',
        judul: 'Right, read first and use it after',
        isi: 'If the amount or the shop name is different, do not use the code and call the bank.',
      },
      lapor: {
        detail: 'Report it as a scam',
        judul: 'This was a real message from your bank',
        isi: 'You triggered it yourself by paying. The one to report is anyone who asks you for that code.',
      },
    },
  },
  diretas: {
    modus: 'Hacked friend asking for phone credit',
    pengirim: 'Dewi (school friend)',
    nomor: 'Saved in your contacts',
    pesan: [
      'Are you busy? [[1|Please buy Rp200,000 of phone credit]] for [[2|08xx-0000-3390]]. I will pay you back tonight.',
      '[[3|Do not call yet, I am in a meeting.]]',
      'And please vote for my niece’s drawing at [[4|dukung-lomba.contoh]], just sign in with your number.',
    ],
    tanda: [
      { judul: 'A sudden request for money or phone credit', isi: 'The name and photo are Dewi’s, but the person typing may not be.' },
      { judul: 'The credit is for another number', isi: 'If it is for Dewi, why is it not Dewi’s number?' },
      { judul: 'You are told not to call', isi: 'A voice would give the lie away. Being told not to call is the best reason to call.' },
      { judul: 'A link that wants your phone number', isi: 'This may be how Dewi’s account was taken over. You would be next.' },
    ],
    pilihan: {
      klik: {
        detail: 'Vote for the drawing, it only takes a moment',
        judul: 'Your account goes the same way as Dewi’s',
        isi: 'The voting page asks for your number and a login code. With those two, someone else can use your chat account.',
        alur: [
          { label: 'Login code', teks: 'The number and login code for your chat account are sent to the scammer’s server.' },
          { label: 'Account taken', teks: 'You are logged out of your own account.' },
          { label: 'Credit request', teks: 'All your contacts receive the same message, this time in your name.' },
        ],
      },
      balas: {
        detail: '“OK, I will buy it now”',
        judul: 'The phone credit was not for Dewi',
        isi: 'Phone credit is hard to get back once it is sent. If it works once, the scammer will ask again.',
        alur: [
          { label: 'Rp200,000', teks: 'The phone credit goes to the scammer’s number.' },
          { label: 'Rp500,000', teks: 'Soon “Dewi” needs more, and this time the amount is larger.' },
        ],
      },
      abaikan: {
        detail: 'Later, I am busy',
        judul: 'You are safe, Dewi is not',
        isi: 'Your money is safe. But someone else is still using Dewi’s account, and she may not know yet.',
      },
      verifikasi: {
        detail: 'Call Dewi right now',
        judul: 'Right, one call clears it up',
        isi: 'Dewi learns that her account was taken over and can recover it quickly. If she does not answer, ask through another friend.',
      },
      lapor: {
        detail: 'Report the credit number and warn other friends',
        judul: 'Well done, you stopped it from spreading',
        isi: 'Report the number that wanted the credit to aduannomor.id, then tell your friends so nobody sends money.',
      },
    },
  },
}

export const TAHAN_INGGRIS = { label: 'Blocked', teks: 'The message stops at your shield. Your data and money stay on your phone.' }

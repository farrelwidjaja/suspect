/**
 * Pola bahasa Inggris untuk aturan di deteksi.ts. Hanya dipakai pada pesan yang tidak diberi skor
 * karena bukan bahasa Indonesia, jadi penilaian pesan Indonesia dan angka ujinya tidak ikut berubah.
 * Pola ini sengaja sederhana dan ketepatannya belum diukur. Aplikasi mengatakannya kepada pengguna.
 */
const MINTA = String.raw`(?:send|give|share|reply|tell|provide|enter|confirm|text|forward|submit|update|verify|type)`
const RAHASIA = String.raw`(?:otp|(?:one[- ]time|verification|security|login|access|6[- ]digit)\s+(?:code|password|passcode|pin)|pin|passwords?|passcode|cvv)`
const DATA = String.raw`(?:(?:bank|account|card|personal|payment|billing|login)\s+(?:details|information|info|number)|id card|passport|driving licen[cs]e|social security(?: number)?|ssn)`

export const POLA_INGGRIS: Record<string, RegExp[]> = {
  rahasia: [new RegExp(String.raw`\b${MINTA}\b[^.!?\n]{0,45}\b${RAHASIA}\b`, 'gi')],
  data: [new RegExp(String.raw`\b${MINTA}\b[^.!?\n]{0,35}\b${DATA}\b`, 'gi')],
  untung: [/\bguaranteed\s+(?:profits?|returns?|income|winnings?)\b/gi, /\brisk[- ]free\b/gi, /\bdouble your (?:money|investment|bitcoin)\b/gi, /\b\d+\s?%\s+(?:profits?|returns?|a day|daily|per (?:day|week|month))/gi],
  hadiah: [/\bcongratulations\b[^.\n]{0,60}\b(?:won|winner|selected|chosen)\b/gi, /\byou(?:'ve|’ve| have)?\s+(?:just\s+)?(?:won|been (?:selected|chosen))\b/gi, /\bclaim (?:your|the|a)\s+(?:\w+\s+){0,2}(?:prize|reward|gift|voucher|bonus)\b/gi, /\b(?:lottery|sweepstakes?)\b/gi],
  dimuka: [/\b(?:processing|admin(?:istration)?|registration|delivery|shipping|redelivery|customs|release|clearance|upfront|activation)\s+(?:fee|charge)s?\b/gi, /\bpay\s+(?:a|the|this|an?\s+small)\s+(?:\w+\s+)?fee\b/gi],
  izin: [/\b(?:install|download)\s+(?:this|the|our|an?)\s+(?:\w+\s+){0,2}(?:app|application|software|file)\b/gi, /\bremote access\b/gi],
  uang: [/\b(?:send|transfer|wire)\s+(?:me\s+|us\s+|the\s+|some\s+)?(?:money|funds|cash|payment)\b/gi, /\bbuy\b[^.!?\n]{0,25}\b(?:gift cards?|phone credit|vouchers?|bitcoin|crypto)\b/gi, /\b(?:lend|borrow)\b[^.!?\n]{0,20}\b(?:money|cash)\b/gi],
  pinjol: [/\b(?:instant|quick|fast|pre-?approved)\s+(?:cash\s+)?loans?\b/gi, /\bno credit check\b/gi],
  loker: [/\bwork from home\b/gi, /\bno (?:interview|experience)(?: needed| required)?\b/gi, /\bearn\b[^.!?\n]{0,30}\b(?:per|a|every)\s+(?:day|hour|week)\b/gi],
  ancaman: [/\b(?:will be|has been|have been|is|was)\s+(?:\w+\s+)?(?:blocked|suspended|locked|closed|deactivated|terminated|limited|restricted|disabled|frozen)\b/gi, /\b(?:legal action|arrest warrant|be arrested)\b/gi],
  desak: [/\b(?:urgent(?:ly)?|immediately|right now|act now|asap|final notice|last chance|today only)\b/gi, /\bwithin\s+(?:the next\s+)?\d+\s?(?:minutes?|mins?|hours?|hrs?)\b/gi, /\bexpires?\s+(?:today|tonight|soon|in \d+)\b/gi, /\bbefore\s+\d{1,2}(?::\d{2})?\s?(?:am|pm)\b/gi],
  bungkam: [/\b(?:do not|don't|don’t|never)\s+(?:tell|call|phone|inform)\b[^.!?\n]{0,25}/gi, /\bkeep (?:this|it) (?:a )?(?:secret|confidential|between us)\b/gi],
  nomorbaru: [/\bmy new (?:phone |mobile )?(?:number|phone)\b/gi, /\b(?:lost|broke|dropped)\s+my\s+(?:phone|mobile)\b/gi, /\bchanged my (?:phone )?number\b/gi],
  gantibayar: [/\b(?:new|updated|changed)\s+(?:our\s+|my\s+)?(?:bank|payment)\s+(?:account|details)\b/gi],
}
/** "Do not share your code" adalah peringatan yang benar, bukan tanda bahaya. */
export const LARANGAN_INGGRIS = /\b(?:do not|don't|don’t|never|not|won't|won’t)\b(?:\s+\w+){0,2}\s*$/i

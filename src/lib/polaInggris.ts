/**
 * Pola bahasa Inggris untuk aturan di deteksi.ts. Bobot dan cara menggabungkannya sama dengan aturan bahasa Indonesia.
 * Pola Indonesia tidak dipakai pada pesan Inggris, karena kata seperti "deposit" artinya biasa saja di sana.
 */
const MINTA = String.raw`(?:send|give|share|reply(?:\s+with)?|tell|provide|enter|confirm|text|forward|submit|update|verify|type|read)`
const RAHASIA = String.raw`(?:otp|(?:one[- ]time|verification|security|login|access|(?:\d|six)[- ]digit)\s+(?:code|password|passcode|pin|number)|(?:\d|six)[- ]digits|pin|passwords?|passcode|cvv|codes?|recovery (?:words|phrase)|seed phrase)`
const DATA = String.raw`(?:(?:bank|account|card|personal|payment|billing|login)\s+(?:details|information|info|number)|id (?:card|number)|your id|passport|driving licen[cs]e|social security(?: number)?|ssn|date of birth|selfie|your card)`
const UANG = String.raw`(?:money|funds|cash|payment|(?:[$£€]\s?)?\d[\d.,]*(?:\s?(?:dollars|pounds|euros|btc|eth|usdt))?|bitcoin|crypto|eth|btc)`

export const POLA_INGGRIS: Record<string, RegExp[]> = {
  rahasia: [new RegExp(String.raw`\b${MINTA}\b[^.!?\n]{0,40}\b${RAHASIA}\b`, 'gi'), /\b(?:numbers|digits|code)\s+(?:that\s+)?you\s+(?:just\s+)?(?:got|received)\b/gi],
  data: [new RegExp(String.raw`\b${MINTA}\b[^.!?\n]{0,35}\b${DATA}\b`, 'gi')],
  untung: [/\bguaranteed\s+(?:\w+\s+)?(?:profits?|returns?|income|winnings?|\d+\s?%)/gi, /\b(?:risk[- ]free|(?:zero|no) risk)\b/gi, /\b(?:double|triple)\s+your\s+(?:money|investment|bitcoin|crypto|coins?)\b/gi, /\b\d+\s?%\s+(?:profits?|returns?|a day|a week|daily|weekly|every (?:day|week)|per (?:day|week|month)|last week)/gi, /\btrading (?:signals?|robot|bot|mentor)\b/gi],
  hadiah: [/\bcongratulations\b[^.\n]{0,60}\b(?:won|winner|selected|chosen|picked|draw)\b/gi, /\byou(?:'ve|’ve| have)?\s+(?:just\s+)?(?:won\s+(?:a|an|the|[$£€\d])|been (?:selected|chosen|picked))/gi, /\bclaim (?:your|the|a|it)\b(?:\s+(?:\w+\s+){0,2}(?:prize|reward|gift|voucher|bonus|cash|winnings))?/gi, /\b(?:lottery|sweepstakes?|lucky (?:winner|visitor|draw))\b/gi, /\bfree (?:iphone|phone|laptop|voucher)\b/gi],
  dimuka: [/\b(?:processing|admin(?:istration)?|registration|shipping|redelivery|customs|release|clearance|upfront|activation|insurance|unpaid shipping)\s+(?:fee|charge|payment|deposit)s?\b/gi, /\bpay\s+(?:a|the|this|an?\s+small|only)\s+(?:\w+\s+){0,2}(?:fee|charge|tax|deposit|insurance)\b/gi, /\bjust\s+(?:pay|cover)\b[^.!?\n]{0,25}\b(?:shipping|postage|delivery)\b/gi, /\b(?:pay|deposit|top up|recharge)\b[^.!?\n]{0,30}\b(?:to (?:claim|release|unlock|receive|withdraw|continue)|first and)\b/gi],
  izin: [/\b(?:install|download)\s+(?:this|our|the attached|a (?:support|remote))\s+(?:\w+\s+){0,2}(?:app|application|software|file|tool)\b/gi, /\bremote access\b/gi, /\b(?:allow|let)\s+(?:them|us|me|our \w+)\s+(?:to\s+)?(?:connect|access|control)\b/gi],
  uang: [new RegExp(String.raw`\b(?:send|transfer|wire)\s+(?:me\s+|us\s+|the\s+|some\s+|over\s+|any\s+)?${UANG}`, 'gi'), /\b(?:buy|get|need)\b[^.!?\n]{0,25}\b(?:gift cards?|vouchers?|bitcoin|crypto)\b/gi, /\b(?:lend|borrow|need)\b[^.!?\n]{0,20}\b(?:money|cash)\b/gi, /\b(?:transfer|pay|send)\s+(?:it\s+|them\s+)?(?:now|today|immediately)\b/gi],
  pinjol: [/\b(?:instant|quick|fast|pre-?approved)\s+(?:\w+\s+)?loans?\b/gi, /\bpre-?approved\s+for\b/gi, /\bno credit check\b/gi, /\bbad credit ok\b/gi, /\berase your debts?\b/gi],
  loker: [/\bwork(?:ing)? from home\b/gi, /\bno (?:interview|experience|skills?)(?:\s+(?:needed|required))?\b/gi, /\b(?:earn|make|paid)\b[^.!?\n]{0,30}\b(?:per|a|every|each)\s+(?:day|hour|week|like|task|review)\b/gi, /\b(?:part-?time|remote|online)\s+(?:\w+\s+)?job\b/gi, /\b(?:daily pay|paid (?:daily|every evening|the same day|in (?:usdt|crypto)))\b/gi],
  ancaman: [/\b(?:will be|has been|have been|is|was)\s+(?:\w+\s+)?(?:blocked|suspended|locked|closed|deactivated|terminated|limited|restricted|disabled|frozen|disconnected|cut off|deleted|erased)\b/gi, /\b(?:legal action|warrant|be arrested|stop the arrest|bail)\b/gi, /\bwill be (?:cancelled|sent back|returned)\s+unless\b/gi, /\blicen[cs]e will be\b/gi],
  desak: [/\b(?:urgent(?:ly)?|immediately|right now|right away|straight away|act now|asap|final (?:notice|reminder)|last chance|today only|before it's too late)\b/gi, /\bwithin\s+(?:the next\s+)?\d+\s?(?:minutes?|mins?|hours?|hrs?)\b/gi, /\bexpires?\s+(?:today|tonight|soon)\b/gi, /\b(?:tonight|today)\s+(?:only|or)\b/gi, /\bonly \d+ (?:seats?|spots?|left)\b/gi],
  bungkam: [/\b(?:do not|don't|don’t)\s+(?:tell|call|phone|inform)\s+(?!(?:the number|this number|us if|back)\b)[^.!?\n]{0,25}/gi, /\bkeep (?:this|it) (?:a )?(?:secret|quiet|confidential|between us)\b/gi, /\bit(?:'s|’s| is) confidential\b/gi],
  nomorbaru: [/\bmy (?:new|temporary) (?:phone |mobile )?number\b/gi, /\b(?:this is|got) (?:my |a )?(?:new|temporary) number\b/gi, /\b(?:lost|broke|dropped|smashed|damaged)\s+my\s+(?:phone|mobile)\b/gi, /\bphone (?:is|was|got|fell)\s+(?:broken|smashed|in the)\b/gi, /\b(?:save|add) (?:this|my) (?:new )?number\b/gi, /\bchanged my (?:phone )?number\b/gi],
  gantibayar: [/\b(?:new|updated|changed|update)\s+(?:our\s+|my\s+|your\s+)?(?:bank|payment)\s+(?:account|details)\b/gi],
  bedanama: [/\baccount name\b[^.!?\n]{0,20}\b(?:different|not match|another)\b/gi, /\b(?:my|our) (?:friend|cousin|colleague|agent)(?:'s|’s) account\b/gi],
}
/** "Do not share your code" dan "we will never ask you to send your PIN" adalah peringatan yang benar, bukan tanda bahaya. */
export const LARANGAN_INGGRIS = /\b(?:do not|don't|don’t|never|not|won't|won’t|didn't|didn’t)\b(?:\s+\w+){0,5}\s*$/i
export const BANTAHAN_INGGRIS = /\b(?:do not|don't|don’t|never|won't|won’t)\b/i

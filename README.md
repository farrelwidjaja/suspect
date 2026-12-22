# SUSPECT

**A practice simulator for facing scams. You can be scammed safely here before you face the real thing, and two of the twelve messages are genuine, so you learn to tell them apart instead of suspecting everything.**

SUSPECT pairs a safe scam rehearsal with an on-device checker for messages and links, so you practise first, then check the real thing without sending it to anyone.

**Play in English: https://suspect-sigma.vercel.app/?lang=en**

Main dalam Bahasa Indonesia: https://suspect-sigma.vercel.app

No account needed. Built for ForgeHacks December 2026. The app opens in Indonesian, the language of the people it is for. The EN/ID switch at the top changes everything except the messages you check yourself, and your choice is remembered on your device.

![Home screen in English with a live 3D preview of an attack](docs/home.png)

## The problem

From 22 November 2024 to 30 November 2025, the Indonesia Anti-Scam Centre (IASC) received **373,129 scam reports** with **Rp8.2 trillion** in total reported losses. **Rp389.3 billion** was successfully blocked, or about 4.76 percent.

Update: up to 30 November 2026, IASC recorded **780,706 reports** and **Rp950.98 billion** in blocked funds. No percentage is given for this newer period, because we found no official total of losses for it. Both sets of figures count from 22 November 2024 but end on different dates, so they should not be read as a trend.

Our view: it is better to stop a scam before the money is sent than to try to block it afterwards. That is why SUSPECT exists.

<sub>Sources: [OJK press release SP 221, 11 December 2025](https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Documents/Pages/RDKB-November-2025/SP%20221%20RDKB%20Nov%202025%20Sektor%20Jasa%20Keuangan%20yang%20Stabil%20Mendukung%20Pertumbuhan%20Ekonomi%20yang%20Lebih%20Optimal%20dan%20Berkelanjutan.pdf) (in Indonesian). Percentage from IASC data quoted by [Kompas.com, 14 December 2025](https://money.kompas.com/read/2025/12/14/070500626/rata-rata-korban-penipuan-baru-melapor-ke-iasc-12-jam-usai-kejadian). Update: [OJK press release SP 246, 4 December 2026](https://ojk.go.id/id/berita-dan-kegiatan/siaran-pers/Pages/OJK-dan-FinCoNet-Gelar-Seminar-Internasional-Peran-Pengawasan-Perilaku-Pasar-dalam-Membangun-Kepercayaan-di-SJK.aspx), and [CNBC Indonesia, 17 December 2026](https://www.cnbcindonesia.com/market/20261217175846-17-795186/ojk-hentikan-1529-keuangan-ilegal-pinjaman-online-paling-banyak), which states the end date (both in Indonesian).</sub>

Scams in Indonesia arrive as ordinary messages: a wedding invitation that is really an Android app, a courier asking for Rp12,000, a "bank officer" who needs your one-time code. Warnings usually say "be careful", but they do not show what happens after the tap, so the danger stays abstract. Older parents and first-time smartphone users in particular need something quicker than a security guide.

SUSPECT puts them in front of the message, lets them choose, and shows the consequence.

## Architecture

```mermaid
flowchart TB
  subgraph D["On the user's device: no server, your message is not sent"]
    direction LR
    M["1. Message<br/>pasted by the user"] --> R["2. Red-flag rules<br/>19 clear signs"]
    M --> A["2. AI model, 33 KB<br/>learned word weights"]
    R --> S["3. Risk score<br/>0 to 100"]
    A --> S
    S --> E["4. Explanation<br/>red flags and words"]
  end
  classDef langkah fill:#ffffff,stroke:#0b5d3f,stroke-width:2px,color:#10261d
  class M,R,A,S,E langkah
  style D fill:#e3f0e9,stroke:#0b5d3f,color:#10261d
```

## How to play

1. Open the inbox. It holds 12 messages: 10 follow scam patterns common in Indonesia, and 2 are genuine, so suspecting everything is not a winning strategy.
2. Read a message and pick one of five actions: open the link, reply, ignore, verify through an official channel, or report.
3. Messages arrive one bubble at a time, as in a real chat. A dangerous choice plays a 3D scene of data and money leaving your phone for the scammer's server and account, one step at a time.
4. A safe choice raises a shield that stops the attack, or shows a calm scene when the message is genuine, earns points and explains why it was safe. You can still watch what would have happened.
5. Every message ends with its red flags, or the signs that it is genuine. Tap one and it lights up in the original text. Below them: why scammers use that trick, how to make sure, and what to do if it has already happened.
6. Finish all twelve to get a Scam Awareness Score out of 100 and a level: Rookie, Almost Alert (from 50), Alert (from 70) or Highly Alert (from 90). The level reflects practice, not a guarantee: scammers keep changing their methods, so the certificate reminds players to always check before they transfer. The result is a certificate you can share as an image, followed by what you would have lost, six habits to keep, and the official reporting channels.

| Pattern | Pattern |
| --- | --- |
| Wedding invitation APK | Job offer that asks for a deposit |
| Fake courier fee | Fraudulent investment group |
| Fake bank asking for an OTP | Buyer with a forged transfer receipt |
| Lottery prize | Replaced QRIS payment code |
| Illegal online loan | Hacked friend asking for phone credit |
| *Genuine:* a real courier | *Genuine:* a real one-time code |

![Attack flow after paying a fake courier fee](docs/attack-flow.png)

![Inbox, message, attack flow and score on a phone](docs/phone.png)

## Check your own message

Paste a suspicious message and the app returns a risk score from 0 to 100, the words that influenced the AI most and how strongly, in plain words, and an explanation of every red flag it highlights.

The AI reads **Indonesian only**, because that is what it was trained on. In the English version the interface is English, the example messages stay in Indonesian with a translation, and the app says so before you start. A message in another language gets no score, rather than a misleading one. Every result states whether the message was treated as Indonesian. The app still lists the red flags its rules recognise and tells the user to be careful. For English these are simple patterns for common signs, and their accuracy has not been measured. For other languages only links and .apk files are recognised.

![Message checker with highlighted red flags](docs/message-check.png)

### What the AI does

Scam wording changes faster than any keyword list. The checker therefore combines two parts:

1. **A trained text classifier** ([`src/lib/model.ts`](src/lib/model.ts)). It learned from 2,262 Indonesian messages: 2,019 real SMS from two open research datasets and 243 messages written for this project to cover newer tricks such as APK invitations, fake task jobs and QRIS swaps. It looks at words, word pairs and letter fragments, which helps with slang and altered spelling, and outputs the probability that a message is a scam. It also reports how much each word raised or lowered that probability, so the answer can be explained. The checker describes this in plain words, and **About AI** shows the actual numbers for one example.
2. **Nineteen red-flag rules** ([`src/lib/deteksi.ts`](src/lib/deteksi.ts)). They give each finding a plain-language reason, such as "asks for a secret code" or "asks you to pay first".

The AI can raise the risk score but never lowers what the rules found, because a missed scam costs more than an extra check.

| Evaluation on messages kept out of training | Messages | Scams caught | Precision | Genuine messages wrongly flagged |
| --- | --- | --- | --- | --- |
| Real SMS, AI only | 505 | 90% | 87% | 4.2% |
| Newer scam styles, AI only | 40 | 95% | 83% | 20% |

On the 40 newer messages the rules alone warned about 7 of 20 scams. Rules and AI together warned about 19 of 20. The cost was 5 of 20 genuine messages marked "be suspicious", and none marked "high risk". That second set is small and was written by the project author, so read it as an indication, not a benchmark. Data sources, method and limits are in [`ml/README.md`](ml/README.md).

The same figures, data sources and limits are shown inside the app under **About AI**, read from the evaluation file itself. The result can be wrong, and the interface says so. A low score never claims that a message is safe.

## Checking a link

Many scams are not a message but a site: a copy that looks right under an address that is not. Paste a link under **Check, Link** and SUSPECT takes the address apart, shows which part decides who owns the site, gives a risk score and explains every reason. The link is never opened.

![A lookalike link taken apart, with the real owner of the address highlighted](docs/link-check.png)

This part is **not** a trained AI. It is a set of rules about how addresses are written, in [`src/lib/tautan.ts`](src/lib/tautan.ts): brand names on domains that are not theirs, swapped or added letters, a brand placed in the subdomain, letters from other alphabets, link shorteners, unusual endings, raw IP addresses, bait words, and more. It compares brands with 52 official domains that were opened and checked one by one. The list, the sources and the brands we left out are in [`docs/domain-resmi.md`](docs/domain-resmi.md).

The test set, [`tests/set-tautan.ts`](tests/set-tautan.ts), was written and committed before the checker existed. These are the results of the first measurement, with no tuning afterwards:

| Test links | Count | Low | Suspicious | High |
| --- | --- | --- | --- | --- |
| Official links | 48 | **48** | 0 | 0 |
| Genuine sites left off the list on purpose | 14 | 12 | 2 | 0 |
| Fictional fake links | 44 | 2 | 4 | **38** |

The six fake links that were not rated high are a bare shortened link, `bansos-cair-2026.contoh`, `toko-murah-sejahtera.contoh`, `lintang-antar.contoh`, `kerja-santai.contoh` and a page on Google Sites. A scam site whose name mentions no brand can slip through, so a low score is never a guarantee, and the app says so. The fake links were written by the project author, so read the figures as an indication, not a benchmark. Run `node tests/ukur-tautan.ts` for the full table.

### Privacy

**Nothing you paste leaves the device.** There is no server, no analytics and no storage of pasted text, and a pasted link is never opened. The AI model is part of the page itself, so there is no API call to make. The production build also ships a Content Security Policy with `connect-src 'none'`, so the browser itself blocks background requests from the page. The request counter in the checker is supporting evidence only, because browsers do not log every kind of request. As with any website, the hosting provider still receives the normal requests that load the page.

## Reporting channels shown in the app

| Situation | Channel |
| --- | --- |
| Money already sent | [iasc.ojk.go.id](https://iasc.ojk.go.id) or Kontak OJK 157 |
| You have the scammer's bank account number | [cekrekening.id](https://cekrekening.id) |
| You have the scammer's phone number | [aduannomor.id](https://aduannomor.id) |

## Technology

- Vite, React and TypeScript
- A logistic regression text classifier trained with scikit-learn and run in plain TypeScript, about 33 KB compressed
- three.js for the attack scene, loaded only when it is needed. All models are built in code, with no downloaded assets
- Web Audio for sound effects, synthesised in the browser, off until the player turns them on
- English and Indonesian in one bundle. A test checks that both versions carry the same steps, amounts and red flags
- Plus Jakarta Sans, a typeface by the Indonesian foundry Tokotype, self-hosted
- Node's built-in test runner

The scene pauses when it is off screen, lowers its resolution on slow devices, respects the reduced-motion setting, and falls back to a flat diagram when WebGL is unavailable.

## Run it

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev       # development server
npm test          # model, message and link checker, scenario, translation and sound tests
npm run build     # static files in dist/
npm run preview   # serve the production build
```

`dist/` is a fully static site and works on any host, including a subfolder.

## Project layout

```
src/data/        scenarios and interface text in both languages, reporting channels
src/lib/         AI model, message checker, link checker, sound, score card, saved progress
ml/              training script, training messages and evaluation
src/three/       the 3D attack scene
src/ui/          screens
tests/           model, checker, scenario, translation and sound tests
```

## Data and licence

The AI model is trained mostly on two Indonesian SMS datasets, both licensed under [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/):

- Rahmi, F. and Wibisono, Y. (2016). *Aplikasi SMS Spam Filtering pada Android menggunakan Naive Bayes*. [Dataset page](https://yudiwbs.wordpress.com/2018/08/05/dataset-klasifikasi-bahasa-indonesia-sms-spam-klasifikasi-teks-dengan-scikit-learn/)
- Theodorus, A., Prasetyo, T. K., Hartono, R. and Suhartono, D. (2021). *Short Message Service (SMS) Spam Filtering using Machine Learning in Bahasa Indonesia*. EIConCIT 2021. [Repository](https://github.com/agustinustheo/sms-classifier-model)

The model file, `src/lib/model.json`, is derived from both and is shared under the same licence. Full details are in [`ml/README.md`](ml/README.md).

## A note on the content

Every sender, phone number, bank account and web address in the game is fictional. Addresses end in `.contoh` ("example" in Indonesian), which is not a registered domain ending, so none of them can be opened. The scenarios are written from the target's side and do not explain how to run a scam.

# SUSPECT

**A ten-message simulation that lets Indonesians get scammed safely, so they recognise the real thing.**

Built for ForgeHacks December 2026. The interface is in Indonesian because the people it is for read Indonesian.

![Home screen with a live 3D preview of an attack](docs/home.png)

## The problem

Scams in Indonesia arrive as ordinary messages: a wedding invitation that is really an Android app, a courier asking for Rp12,000, a "bank officer" who needs your one-time code. Warnings usually say "be careful", but they do not show what happens after the tap, so the danger stays abstract. Older parents and first-time smartphone users in particular need something quicker than a security guide.

SUSPECT puts them in front of the message, lets them choose, and shows the consequence.

## How to play

1. Open the inbox. It holds 10 messages, each based on a scam pattern common in Indonesia.
2. Read a message and pick one of five actions: open the link, reply, ignore, verify through an official channel, or report.
3. A dangerous choice plays a 3D scene of data and money leaving your phone for the scammer's server and account, one step at a time.
4. A safe choice earns points and explains why it was safe. You can still watch what would have happened.
5. Every message ends with its red flags highlighted in the original text.
6. Finish all ten to get a *Kebal Tipu* (scam-proof) score out of 100, a shareable score card, six habits to keep, and the official reporting channels.

| Pattern | Pattern |
| --- | --- |
| Wedding invitation APK | Job offer that asks for a deposit |
| Fake courier fee | Fraudulent investment group |
| Fake bank asking for an OTP | Buyer with a forged transfer receipt |
| Lottery prize | Replaced QRIS payment code |
| Illegal online loan | Hacked friend asking for phone credit |

![Attack flow after paying a fake courier fee](docs/attack-flow.png)

![Inbox, message, attack flow and score on a phone](docs/phone.png)

## Check your own message

Paste a suspicious message and the app returns a risk score from 0 to 100, highlights the risky parts, and explains each one.

![Message checker with highlighted red flags](docs/message-check.png)

The checker is a weighted set of Indonesian language patterns in [`src/lib/deteksi.ts`](src/lib/deteksi.ts). It can be wrong, and the interface says so. A low score never claims that a message is safe.

**Nothing you paste leaves the device.** There is no server, no analytics and no storage of pasted text. The production build also ships a Content Security Policy with `connect-src 'none'`, so the browser itself blocks background requests from the page.

## Reporting channels shown in the app

| Situation | Channel |
| --- | --- |
| Money already sent | [iasc.ojk.go.id](https://iasc.ojk.go.id) or Kontak OJK 157 |
| You have the scammer's bank account number | [cekrekening.id](https://cekrekening.id) |
| You have the scammer's phone number | [aduannomor.id](https://aduannomor.id) |

## Technology

- Vite, React and TypeScript
- three.js for the attack scene, loaded only when it is needed. All models are built in code, with no downloaded assets
- Overpass, a typeface derived from road signs, self-hosted
- Node's built-in test runner

The scene pauses when it is off screen, lowers its resolution on slow devices, respects the reduced-motion setting, and falls back to a flat diagram when WebGL is unavailable.

## Run it

Requires Node.js 22 or newer.

```bash
npm ci
npm run dev       # development server
npm test          # checker and scenario tests
npm run build     # static files in dist/
npm run preview   # serve the production build
```

`dist/` is a fully static site and works on any host, including a subfolder.

## Project layout

```
src/data/        scenarios, tips and reporting channels
src/lib/         message checker, score card, saved progress
src/three/       the 3D attack scene
src/ui/          screens
tests/           checker and scenario tests
```

## A note on the content

Every sender, phone number, bank account and web address in the game is fictional. Addresses end in `.contoh` ("example" in Indonesian), which is not a registered domain ending, so none of them can be opened. The scenarios are written from the target's side and do not explain how to run a scam.

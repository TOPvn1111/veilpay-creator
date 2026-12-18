# VeilPay Creator — Private payouts on BNB Chain with AnomaPay

**BNB Chain Privacy Hackathon · AnomaPay track “Onchain Privacy Made Easy” ($10,000)**
Deadline: **15 January 2027, 23:59 UTC** · Submit on [HackQuest](https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)

Creators, freelancers and KOLs get paid into a public wallet today — which means every
brand deal, rate card and monthly income is visible to competitors, fans and scammers forever.
VeilPay Creator replaces the public wallet address with an **AnomaPay Pay Address** and wraps it
in a guided product: payment links, QR codes, address validation, a plain-language privacy
explainer, and **selective-disclosure receipts** for tax/audit.

## What is real vs simulated (honest scope)

| Layer | Status |
|---|---|
| Keyring generation (`createUserKeyring`) | ✅ Real, in-browser via `@anomaorg/anoma-app-sdk` v2.0.1 |
| Pay Address encode (`extractUserPublicKeys` + `encodePayAddress`) | ✅ Real (184 chars) |
| Pay Address validation/decode (`isValidPayAddress`, `decodePayAddress`) | ✅ Real, blocks invalid payments |
| Keyring backup/restore (`toUserKeyringJson` / `fromUserKeyringJson`) | ✅ Real, local only |
| Payment link + QR, link prefill | ✅ Real |
| Selective-disclosure receipt + SHA-256 content hash | ✅ Real local document (not an on-chain proof) |
| Mint / shielded transfer / burn settlement | ⚠️ **Simulated** in this build — no funds move, no fake tx hash |

Why simulated settlement? The documented transfer flow
([docs.anoma.net/transfers](https://docs.anoma.net/transfers)) submits proofs to the production
backend (`backend.anoma.money`) with Permit2 signatures against live chains. There is no
documented BNB Chain testnet deployment/forwarder we could verify, and this prototype must
never move real funds or ask for private keys. The production path is: connect wallet (wagmi) →
mint (Permit2 → forwarder) → shielded transfer to the Pay Address → burn to withdraw,
exactly as in the Anoma docs. The UX, validation and receipt layers built here carry over unchanged.

## Architecture

```
index.html            entry
src/main.ts           UI: identity, payment link/QR, payer flow, explainer, receipts
src/anoma.ts          typed wrapper around @anomaorg/anoma-app-sdk (initSdk/WASM)
src/style.css         dark BNB-gold theme, print stylesheet for receipts
scripts/test-sdk.mjs  Node test: init WASM, create keyring, encode/validate/decode, roundtrip
```

Privacy/security decisions:

- Keyring is generated locally, kept only in `sessionStorage` (dies with the tab),
  and only leaves the browser if the user explicitly downloads a backup.
- No analytics, no backend, no network calls with key material. Static site (GitHub Pages-ready).
- Payment is blocked unless `isValidPayAddress` passes.
- Receipts disclose only toggled fields; the SHA-256 hash makes edits detectable.

## Run locally

Requires Node.js ≥ 22.

```bash
npm install
npm run dev        # http://localhost:5173
npm run test:sdk   # verify real Anoma SDK keyring + Pay Address flow in Node
npm run build      # typecheck + production build into dist/ (relative base, Pages-ready)
npm run preview    # serve the production build
```

## Deploy (GitHub Pages)

1. Push this folder to a public GitHub repo.
2. `npm run build`, then publish `dist/` (e.g. `npx gh-pages -d dist`, or a GitHub Actions
   Pages workflow). Relative asset paths (`base: "./"`) work on project sites.
3. The WASM asset (~536 kB) is bundled automatically; ensure the host serves `.wasm`
   as `application/wasm` (GitHub Pages does).

## Demo script (2 minutes)

1. Open the app — point at “Anoma SDK: WASM ready ✓”.
2. Click **Create Pay Address** → a real 184-char Pay Address appears. Download the backup.
3. Enter amount 250 USDT + memo → **Generate link + QR**. Copy the link.
4. Open the link in a new tab — payer form is prefilled. Click **Validate address** → valid ✓.
5. Break one character → validation blocks the payment. Restore it.
6. **Review private payment** → show public-vs-private table → confirm simulated payment.
7. Receipt appears; toggle off “Payer name”, re-confirm, show the field disappear.
   Download the receipt JSON.
8. Close with the honest scope: identity layer is real Anoma SDK today; settlement plugs into
   mint/transfer/burn once a BNB Chain deployment is available.

## Roadmap

- Wallet connect (wagmi/viem) + Permit2 mint, shielded transfer, burn — per Anoma Transfers docs.
- Encrypted keyring vault (passkey-derived keyring via `createUserKeyringFromPasskey`).
- Creator dashboard: incoming payments, per-brand links, monthly tax export.
- Vietnamese localization for SEA creator market.

## Links

- Hackathon: https://www.bnbchain.org/en/blog/introducing-the-bnb-chain-privacy-hackathon-with-65-000-in-base-prizes
- HackQuest: https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon
- Anoma docs: https://docs.anoma.net/getting-started · https://docs.anoma.net/transfers
- SDK: `@anomaorg/anoma-app-sdk`

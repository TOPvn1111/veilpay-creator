# HackQuest submission draft — VeilPay Creator (AnomaPay track)

> Fill the four required links before submitting: codebase, app website, X post, video pitch.
> Deadline: 15 January 2027, 23:59 UTC.

## Project name
VeilPay Creator

## Tagline
Get paid like a creator, not like a public ledger — private payouts with AnomaPay Pay Addresses and selective-disclosure receipts.

## Track
AnomaPay — Onchain Privacy Made Easy

## Description
Every creator, freelancer and KOL who gets paid onchain today publishes their income.
A public wallet address reveals who paid them, how much, how often, and what their rate card
looks like — forever, to competitors, fans and scammers.

VeilPay Creator makes AnomaPay usable for this audience:

1. **One-click private identity.** The app generates a real Anoma Pay keyring in the browser
   with `@anomaorg/anoma-app-sdk` and derives a shareable Pay Address. The keyring never leaves
   the tab (session storage only, explicit backup download).
2. **Payment links + QR.** Creators generate per-deal links with amount/token/memo prefilled
   and drop the QR into media kits and invoices — no wallet address exposed.
3. **Guided payer flow.** Payers validate the Pay Address with the real SDK
   (`isValidPayAddress`/`decodePayAddress`) before reviewing; invalid addresses are blocked.
   A plain-language table shows exactly what the world sees vs what stays private.
4. **Selective-disclosure receipts.** After payment, the creator chooses which fields
   (amount, payer, memo, date) appear on a receipt for tax/audit, sealed with a SHA-256
   content hash. Private by default, provable on demand.

**Honest scope:** the identity layer (keyring, Pay Address encode/validate/decode,
backup/restore) is fully real and tested. Settlement (mint → shielded transfer → burn) is
simulated in this build because the documented flow targets the production proving backend
and live chains, with no verifiable BNB Chain testnet forwarder; we refuse to fake transaction
hashes or move real funds in a demo. The production integration path follows
docs.anoma.net/transfers unchanged.

## How AnomaPay is used
- `initSdk()` loads the Rust/WASM cryptographic layer.
- `createUserKeyring()` + `extractUserPublicKeys()` + `encodePayAddress()` create the
  recipient's Pay Address (184 chars).
- `isValidPayAddress()` / `decodePayAddress()` guard the payer flow.
- `toUserKeyringJson()` / `fromUserKeyringJson()` power backup/restore.
- Roadmap: Permit2 mint, shielded transfer, burn via `TransferBuilder`/`TransferBackendClient`.

## Links (fill in)
- Codebase: TODO_GITHUB_REPO_URL
- App website: TODO_DEPLOYED_DEMO_URL
- X post: TODO_X_POST_URL
- Video pitch: TODO_VIDEO_URL

## Tech stack
TypeScript, Vite, `@anomaorg/anoma-app-sdk` v2.0.1, qrcode. Static site, no backend,
no analytics, GitHub Pages-ready.

## What we learned
AnomaPay's Pay Address is the right primitive for creator payouts, but raw addresses are
scary. Links, QR, validation and receipts are the difference between a protocol demo and a
product a KOL would actually put in their bio.

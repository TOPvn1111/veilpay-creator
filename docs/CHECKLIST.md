# Remaining steps checklist — VeilPay Creator submission

Deadline: **15 January 2027, 23:59 UTC** (06:59 Vietnam time, 16 Jan). HackQuest requires
four links: codebase, app website, X post, video pitch.

## Done locally
- [x] App built: real Anoma SDK keyring + Pay Address encode/validate, payment link/QR,
      payer flow, privacy explainer, selective-disclosure receipts
- [x] `npm run test:sdk` passes (keyring → 184-char Pay Address → validate/decode/roundtrip)
- [x] `npm run build` passes; WASM bundled; preview serves index/JS/CSS/WASM with 200s
- [x] README, submission draft, X draft, 90s video script

## Nguyen / parent agent to do
- [ ] Register on HackQuest for BNB Privacy Hackathon, choose **AnomaPay** track
      (https://www.hackquest.io/hackathons/BNB-Privacy-Hackathon)
- [ ] Create public GitHub repo (e.g. `veilpay-creator`) and push this folder
      (node_modules/dist are gitignored; never commit a keyring backup)
- [ ] Deploy demo: `npm run build` → publish `dist/` to GitHub Pages; open the live URL and
      click Create Pay Address once to confirm WASM loads on the deployed site
- [ ] Approve exact X post text (docs/X_POST.md), fill demo/repo links, post it, save URL
- [ ] Record 90-second video (docs/VIDEO_SCRIPT_90S.md), upload (YouTube/X), save URL
- [ ] Fill the four TODO links in docs/SUBMISSION.md and submit on HackQuest before deadline
- [ ] Optional upgrade if time: wallet connect + real mint/transfer/burn once a BNB Chain
      AnomaPay deployment/forwarder is confirmed with the Anoma team; Vietnamese UI toggle

## Safety rules
- Only Nguyen signs wallet transactions / posts publicly / submits.
- Never share seed phrase, private key, or a real keyring backup.
- Do not claim live settlement until a real transaction is verified on-chain.

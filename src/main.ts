import "./style.css";
import QRCode from "qrcode";
import {
  initAnoma,
  createIdentity,
  restoreIdentity,
  serializeIdentity,
  validatePayAddress,
  describePayAddress,
  type Identity,
} from "./anoma";

const $ = <T extends HTMLElement = HTMLElement>(sel: string) =>
  document.querySelector<T>(sel)!;

const SESSION_KEY = "veilpay.keyring.session";
let identity: Identity | null = null;

interface Receipt {
  id: string;
  createdAt: string;
  status: "SIMULATED_DEMO_SETTLEMENT";
  token: string;
  amount?: string;
  payer?: string;
  memo?: string;
  recipientPayAddress: string;
  disclosure: Record<string, boolean>;
  note: string;
  contentHashSha256: string;
}
let lastReceipt: Receipt | null = null;

document.querySelector("#app")!.innerHTML = `
<header class="nav">
  <div class="brand"><span class="logo">◐</span> VeilPay <em>Creator</em></div>
  <nav>
    <a href="#get-paid">Get paid</a><a href="#pay">Pay someone</a>
    <a href="#privacy">Why private?</a><a href="#receipt">Receipts</a>
  </nav>
  <span id="sdkStatus" class="pill warn">Anoma SDK: loading WASM…</span>
</header>

<section class="hero">
  <p class="eyebrow">BNB Chain Privacy Hackathon · AnomaPay track</p>
  <h1>Get paid like a creator.<br/>Not like a public ledger.</h1>
  <p class="sub">Brands, fans and clients pay your <strong>AnomaPay Pay Address</strong> instead of your
  public wallet — so your income, balance and payer list stop being public information.
  When tax season comes, you disclose exactly what you choose, nothing more.</p>
  <div class="cta">
    <a class="btn primary" href="#get-paid">Create my Pay Address</a>
    <a class="btn ghost" href="#privacy">See what stays private</a>
  </div>
  <p class="honest">Honest demo scope: keyring generation and Pay Address encode/validate run for real
  in your browser via <code>@anomaorg/anoma-app-sdk</code>. Settlement is <strong>simulated</strong> in this
  hackathon build — no real funds move and no fake transaction hash is shown.</p>
</section>

<section id="get-paid" class="card">
  <h2>1 · Your private receiving identity</h2>
  <p class="muted">One click creates an Anoma Pay keyring locally. Your Pay Address is safe to share
  publicly — it reveals none of your balances or history. The private keyring never leaves this tab
  (session storage only) unless you download a backup.</p>
  <div class="row">
    <button id="createBtn" class="btn primary">Create Pay Address</button>
    <label class="btn ghost file">Restore backup<input id="restoreFile" type="file" accept="application/json" hidden /></label>
    <button id="backupBtn" class="btn ghost" disabled>Download keyring backup</button>
    <button id="clearBtn" class="btn danger" disabled>Forget keyring</button>
  </div>
  <div id="identityBox" class="hidden">
    <label>Your Pay Address <span id="addrMeta" class="muted"></span></label>
    <div class="addrRow"><code id="payAddress"></code>
      <button id="copyAddr" class="btn small">Copy</button></div>
    <div class="grid2">
      <div>
        <h3>Payment link</h3>
        <label>Amount <input id="linkAmount" type="number" min="0" step="any" placeholder="250" /></label>
        <label>Token
          <select id="linkToken"><option>USDT</option><option>USDC</option><option>BNB</option></select></label>
        <label>Memo (shown to payer) <input id="linkMemo" placeholder="Sponsored post — December" /></label>
        <label>Your display name <input id="linkName" placeholder="TOPvn" /></label>
        <button id="makeLink" class="btn primary">Generate link + QR</button>
        <div class="addrRow hidden" id="linkRow"><code id="payLink"></code>
          <button id="copyLink" class="btn small">Copy</button></div>
      </div>
      <div class="qrBox"><img id="qrImg" alt="Payment QR code" class="hidden" />
        <p class="muted" id="qrHint">Your QR appears here. Put it in your media kit, bio or invoice.</p></div>
    </div>
  </div>
  <p id="identityMsg" class="msg"></p>
</section>

<section id="pay" class="card">
  <h2>2 · Pay a creator privately</h2>
  <p class="muted">Paste a Pay Address (or open a VeilPay link). We validate it with the real Anoma SDK
  before anything else — a typo can never silently send money into the void.</p>
  <label>Recipient Pay Address <textarea id="payTo" rows="3" placeholder="184-character Pay Address…"></textarea></label>
  <div class="grid3">
    <label>Amount <input id="payAmount" type="number" min="0" step="any" placeholder="250" /></label>
    <label>Token <select id="payToken"><option>USDT</option><option>USDC</option><option>BNB</option></select></label>
    <label>Your name (optional) <input id="payFrom" placeholder="Brand / client" /></label>
  </div>
  <label>Memo <input id="payMemo" placeholder="What is this payment for?" /></label>
  <div class="row">
    <button id="validateBtn" class="btn ghost">Validate address</button>
    <button id="payBtn" class="btn primary">Review private payment</button>
  </div>
  <p id="payMsg" class="msg"></p>
  <div id="reviewBox" class="hidden review"></div>
</section>

<section id="privacy" class="card">
  <h2>3 · Public wallet vs shielded payment</h2>
  <table>
    <thead><tr><th>What an observer sees</th><th>Public BNB wallet</th><th>VeilPay (AnomaPay)</th></tr></thead>
    <tbody>
      <tr><td>Who paid you</td><td>Visible forever</td><td>Hidden in shielded pool</td></tr>
      <tr><td>How much you earned</td><td>Visible per payment</td><td>Hidden; you disclose selectively</td></tr>
      <tr><td>Your total balance / income</td><td>Anyone can add it up</td><td>Not derivable from your Pay Address</td></tr>
      <tr><td>Your other clients &amp; rates</td><td>Public negotiation leverage</td><td>Private</td></tr>
      <tr><td>Proof for tax / audit</td><td>Whole wallet history</td><td>Receipt with only the fields you choose</td></tr>
      <tr><td>What is still public</td><td>Everything</td><td>That a shielded transfer happened; deposit/withdrawal edges</td></tr>
    </tbody>
  </table>
  <p class="muted">Privacy is not secrecy from the law: VeilPay is built for <em>selective disclosure</em> —
  private by default, provable when you decide.</p>
</section>

<section id="receipt" class="card">
  <h2>4 · Selective-disclosure receipt</h2>
  <p class="muted">After a payment, choose exactly which fields appear on the receipt you share with an
  accountant, brand or tax authority. The receipt carries a SHA-256 content hash so any edit is detectable.
  It is a local document hash — not an on-chain proof.</p>
  <div class="checks">
    <label><input type="checkbox" id="dAmount" checked /> Amount</label>
    <label><input type="checkbox" id="dPayer" checked /> Payer name</label>
    <label><input type="checkbox" id="dMemo" checked /> Memo</label>
    <label><input type="checkbox" id="dDate" checked /> Date</label>
  </div>
  <pre id="receiptView" class="receipt">Complete the simulated payment above to generate a receipt.</pre>
  <div class="row">
    <button id="downloadReceipt" class="btn ghost" disabled>Download receipt JSON</button>
    <button id="printReceipt" class="btn ghost" disabled>Print / save PDF</button>
  </div>
</section>

<section class="card">
  <h2>Creator onboarding checklist</h2>
  <ol class="steps">
    <li>Create your Pay Address above and download the keyring backup. Store it like a seed phrase.</li>
    <li>Generate a payment link/QR per brand deal and put it in your invoice or media kit.</li>
    <li>Share the Pay Address publicly — it does not expose balances or history.</li>
    <li>At tax time, export selective-disclosure receipts instead of your whole wallet history.</li>
    <li>Never share the keyring backup. Anyone with it controls the funds.</li>
  </ol>
</section>

<footer>VeilPay Creator — hackathon prototype for the AnomaPay “Onchain Privacy Made Easy” track.
Settlement simulated; Anoma SDK identity layer is real. No keys or funds are collected by this page.</footer>
`;

const msg = (id: string, text: string, ok = true) => {
  const el = $(id);
  el.textContent = text;
  el.className = "msg " + (ok ? "ok" : "err");
};

async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function showIdentity() {
  if (!identity) return;
  $("#identityBox").classList.remove("hidden");
  $("#payAddress").textContent = identity.payAddress;
  $("#addrMeta").textContent = `(${identity.payAddress.length} chars, SDK-validated)`;
  ($("#backupBtn") as HTMLButtonElement).disabled = false;
  ($("#clearBtn") as HTMLButtonElement).disabled = false;
}

async function boot() {
  try {
    await initAnoma();
    const pill = $("#sdkStatus");
    pill.textContent = "Anoma SDK: WASM ready ✓";
    pill.className = "pill ok";
  } catch (e) {
    $("#sdkStatus").textContent = "Anoma SDK failed to load: " + String(e);
    return;
  }
  const saved = sessionStorage.getItem(SESSION_KEY);
  if (saved) {
    try {
      identity = await restoreIdentity(saved);
      showIdentity();
      msg("#identityMsg", "Keyring restored from this tab's session storage.");
    } catch { sessionStorage.removeItem(SESSION_KEY); }
  }
  // Prefill payer form from a shared payment link (?pay=&amount=&token=&memo=&name=)
  const q = new URLSearchParams(location.search);
  if (q.get("pay")) {
    ($("#payTo") as HTMLTextAreaElement).value = q.get("pay")!;
    if (q.get("amount")) ($("#payAmount") as HTMLInputElement).value = q.get("amount")!;
    if (q.get("token")) ($("#payToken") as HTMLSelectElement).value = q.get("token")!;
    if (q.get("memo")) ($("#payMemo") as HTMLInputElement).value = q.get("memo")!;
    document.querySelector("#pay")?.scrollIntoView();
    msg("#payMsg", `Payment link loaded${q.get("name") ? " for " + q.get("name") : ""}. Validate, then review.`);
  }
}

$("#createBtn").addEventListener("click", async () => {
  try {
    identity = await createIdentity();
    sessionStorage.setItem(SESSION_KEY, serializeIdentity(identity));
    showIdentity();
    msg("#identityMsg", "Pay Address created locally with the Anoma SDK. Download your backup now.");
  } catch (e) { msg("#identityMsg", "Failed: " + String(e), false); }
});

$("#backupBtn").addEventListener("click", () => {
  if (!identity) return;
  const blob = new Blob([serializeIdentity(identity)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "veilpay-keyring-backup.json";
  a.click();
  URL.revokeObjectURL(a.href);
  msg("#identityMsg", "Backup downloaded. It contains private keys — store it offline, never share it.");
});

$("#clearBtn").addEventListener("click", () => {
  identity = null;
  sessionStorage.removeItem(SESSION_KEY);
  $("#identityBox").classList.add("hidden");
  ($("#backupBtn") as HTMLButtonElement).disabled = true;
  ($("#clearBtn") as HTMLButtonElement).disabled = true;
  msg("#identityMsg", "Keyring forgotten from this tab.");
});

$("#restoreFile").addEventListener("change", async (ev) => {
  const file = (ev.target as HTMLInputElement).files?.[0];
  if (!file) return;
  try {
    identity = await restoreIdentity(await file.text());
    sessionStorage.setItem(SESSION_KEY, serializeIdentity(identity));
    showIdentity();
    msg("#identityMsg", "Keyring restored from backup.");
  } catch (e) { msg("#identityMsg", "Restore failed: " + String(e), false); }
});

const copy = async (text: string, id: string) => {
  await navigator.clipboard.writeText(text);
  msg(id, "Copied.");
};
$("#copyAddr").addEventListener("click", () => identity && copy(identity.payAddress, "#identityMsg"));

$("#makeLink").addEventListener("click", async () => {
  if (!identity) return;
  const q = new URLSearchParams({ pay: identity.payAddress });
  const amount = ($("#linkAmount") as HTMLInputElement).value;
  const memo = ($("#linkMemo") as HTMLInputElement).value;
  const name = ($("#linkName") as HTMLInputElement).value;
  if (amount) q.set("amount", amount);
  q.set("token", ($("#linkToken") as HTMLSelectElement).value);
  if (memo) q.set("memo", memo);
  if (name) q.set("name", name);
  const link = `${location.origin}${location.pathname}?${q}`;
  $("#payLink").textContent = link;
  $("#linkRow").classList.remove("hidden");
  const img = $("#qrImg") as HTMLImageElement;
  img.src = await QRCode.toDataURL(link, { width: 320, margin: 2 });
  img.classList.remove("hidden");
  $("#qrHint").textContent = "Scan to open the private payment page with amount prefilled.";
});
$("#copyLink").addEventListener("click", () => copy($("#payLink").textContent!, "#identityMsg"));

$("#validateBtn").addEventListener("click", async () => {
  const addr = ($("#payTo") as HTMLTextAreaElement).value;
  const valid = await validatePayAddress(addr);
  if (valid) {
    const parts = await describePayAddress(addr);
    msg("#payMsg", `Valid Pay Address ✓ (${addr.trim().length} chars; contains ${parts.join(", ")})`);
  } else msg("#payMsg", "Invalid Pay Address — check for missing characters. Nothing was sent.", false);
});

$("#payBtn").addEventListener("click", async () => {
  const addr = ($("#payTo") as HTMLTextAreaElement).value.trim();
  const amount = ($("#payAmount") as HTMLInputElement).value;
  const token = ($("#payToken") as HTMLSelectElement).value;
  if (!(await validatePayAddress(addr))) {
    msg("#payMsg", "Invalid Pay Address. Payment blocked before review.", false);
    return;
  }
  if (!amount || Number(amount) <= 0) { msg("#payMsg", "Enter an amount > 0.", false); return; }
  const box = $("#reviewBox");
  box.classList.remove("hidden");
  box.innerHTML = `
    <h3>Review — what the world sees vs what stays private</h3>
    <ul>
      <li>Recipient: Pay Address <code>${addr.slice(0, 18)}…${addr.slice(-8)}</code> (identity & balance hidden)</li>
      <li>Amount: <strong>${amount} ${token}</strong> (hidden inside the shielded pool in production)</li>
      <li>Public trace in production: a shielded transfer exists; sender, receiver and amount are not linkable</li>
      <li>This hackathon build: <strong>simulated settlement</strong> — no funds move, no transaction hash is fabricated</li>
    </ul>
    <button id="confirmPay" class="btn primary">Confirm simulated payment</button>`;
  $("#confirmPay").addEventListener("click", async () => {
    const disclosure = {
      amount: ($("#dAmount") as HTMLInputElement).checked,
      payer: ($("#dPayer") as HTMLInputElement).checked,
      memo: ($("#dMemo") as HTMLInputElement).checked,
      date: ($("#dDate") as HTMLInputElement).checked,
    };
    const base: Omit<Receipt, "contentHashSha256"> = {
      id: "veilpay-" + crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      status: "SIMULATED_DEMO_SETTLEMENT",
      token,
      ...(disclosure.amount ? { amount } : {}),
      ...(disclosure.payer && ($("#payFrom") as HTMLInputElement).value
        ? { payer: ($("#payFrom") as HTMLInputElement).value } : {}),
      ...(disclosure.memo && ($("#payMemo") as HTMLInputElement).value
        ? { memo: ($("#payMemo") as HTMLInputElement).value } : {}),
      recipientPayAddress: addr,
      disclosure,
      note: "Selective-disclosure receipt. Local SHA-256 content hash only; not an on-chain proof. Settlement simulated in hackathon demo.",
    };
    lastReceipt = { ...base, contentHashSha256: await sha256(JSON.stringify(base)) };
    $("#receiptView").textContent = JSON.stringify(lastReceipt, null, 2);
    ($("#downloadReceipt") as HTMLButtonElement).disabled = false;
    ($("#printReceipt") as HTMLButtonElement).disabled = false;
    msg("#payMsg", "Simulated payment complete. Receipt generated below — adjust disclosure toggles and re-confirm to change fields.");
    document.querySelector("#receipt")?.scrollIntoView({ behavior: "smooth" });
  });
});

$("#downloadReceipt").addEventListener("click", () => {
  if (!lastReceipt) return;
  const blob = new Blob([JSON.stringify(lastReceipt, null, 2)], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = lastReceipt.id + ".json";
  a.click();
  URL.revokeObjectURL(a.href);
});
$("#printReceipt").addEventListener("click", () => window.print());

boot();

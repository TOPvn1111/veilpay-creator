import {
  initSdk,
  createUserKeyring,
  extractUserPublicKeys,
  encodePayAddress,
  isValidPayAddress,
  decodePayAddress,
  toUserKeyringJson,
  fromUserKeyringJson,
  getPayAddressFromKeyring,
} from "@anomaorg/anoma-app-sdk";

// Node's fetch cannot load file:// URLs; the SDK WASM loader uses fetch.
// In the browser build Vite serves the .wasm asset over HTTP, so this
// polyfill is only needed for this Node test.
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
const origFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = typeof input === "string" ? input : (input.url ?? String(input));
  if (url.startsWith("file://")) {
    const bytes = await readFile(fileURLToPath(url));
    return new Response(bytes, { headers: { "content-type": "application/wasm" } });
  }
  return origFetch(input, init);
};

await initSdk();
const keyring = createUserKeyring();
const payAddress = encodePayAddress(extractUserPublicKeys(keyring));
console.log("payAddress length:", payAddress.length);
console.log("isValidPayAddress:", isValidPayAddress(payAddress));
console.log("decode keys:", Object.keys(decodePayAddress(payAddress)));
const restored = fromUserKeyringJson(toUserKeyringJson(keyring));
console.log("roundtrip same address:", getPayAddressFromKeyring(restored) === payAddress);
console.log("invalid rejected:", !isValidPayAddress("not-a-pay-address"));
if (!isValidPayAddress(payAddress)) process.exit(1);
console.log("SDK TEST PASS");

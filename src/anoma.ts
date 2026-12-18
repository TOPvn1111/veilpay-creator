/**
 * Thin wrapper around @anomaorg/anoma-app-sdk (v2.x).
 *
 * Real SDK operations used here:
 *  - initSdk()               load the Rust/WASM cryptographic layer
 *  - createUserKeyring()     generate the four Anoma Pay key pairs
 *  - extractUserPublicKeys() + encodePayAddress()  -> shareable Pay Address
 *  - isValidPayAddress() / decodePayAddress()      -> validate before paying
 *  - toUserKeyringJson() / fromUserKeyringJson()   -> backup / restore
 *
 * The serialized keyring contains private key material. It is only ever
 * kept in sessionStorage (cleared when the tab closes) or downloaded by
 * the user as an explicit backup. It is never sent over the network.
 */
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
  type UserKeyring,
} from "@anomaorg/anoma-app-sdk";

let ready: Promise<void> | null = null;

export function initAnoma(): Promise<void> {
  if (!ready) ready = initSdk();
  return ready;
}

export interface Identity {
  keyring: UserKeyring;
  payAddress: string;
}

export async function createIdentity(): Promise<Identity> {
  await initAnoma();
  const keyring = createUserKeyring();
  const payAddress = encodePayAddress(extractUserPublicKeys(keyring));
  return { keyring, payAddress };
}

export async function restoreIdentity(json: string): Promise<Identity> {
  await initAnoma();
  const keyring = fromUserKeyringJson(JSON.parse(json));
  return { keyring, payAddress: getPayAddressFromKeyring(keyring) };
}

export function serializeIdentity(identity: Identity): string {
  return JSON.stringify(toUserKeyringJson(identity.keyring));
}

export async function validatePayAddress(address: string): Promise<boolean> {
  await initAnoma();
  try {
    return isValidPayAddress(address.trim());
  } catch {
    return false;
  }
}

export async function describePayAddress(address: string): Promise<string[]> {
  await initAnoma();
  const keys = decodePayAddress(address.trim());
  return Object.keys(keys);
}

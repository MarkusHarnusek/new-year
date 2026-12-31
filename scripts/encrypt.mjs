// Encrypts LETTER.md (never committed) into src/letter.json (safe to commit).
// Usage: npm run encrypt
import { readFile, writeFile } from "node:fs/promises";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";

const SOURCE = new URL("../LETTER.md", import.meta.url);
const TARGET = new URL("../src/letter.json", import.meta.url);
const ITERATIONS = 600_000;

const { subtle } = globalThis.crypto;
const base64 = (bytes) => Buffer.from(bytes).toString("base64");

function fail(message) {
  console.error(message);
  process.exit(1);
}

/** Asks each question in turn without showing what is typed. */
async function askHidden(questions) {
  const silent = new Writable({ write: (_chunk, _encoding, done) => done() });
  const lines = createInterface({
    input: process.stdin,
    output: silent,
    terminal: Boolean(process.stdin.isTTY),
  });
  const typed = lines[Symbol.asyncIterator]();
  const answers = [];
  for (const question of questions) {
    process.stdout.write(question);
    const { value, done } = await typed.next();
    process.stdout.write("\n");
    if (done) fail("Cancelled. Nothing was written.");
    answers.push(value);
  }
  lines.close();
  return answers;
}

const text = await readFile(SOURCE, "utf8").catch(() => fail("LETTER.md was not found."));
if (!text.trim()) fail("LETTER.md is empty.");

const [password, repeated] = await askHidden(["Password (hidden): ", "Repeat password: "]);
if (!password) fail("The password is empty. Nothing was written.");
if (password !== repeated) fail("The passwords do not match. Nothing was written.");
if (password.length < 14) {
  console.warn("Warning: this password is short. A phrase of four or more random words is much safer.");
}

const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
// NFC gives accented letters the same bytes on every keyboard. src/crypto.ts does the same.
const material = await subtle.importKey(
  "raw",
  new TextEncoder().encode(password.normalize("NFC")),
  "PBKDF2",
  false,
  ["deriveKey"],
);
const key = await subtle.deriveKey(
  { name: "PBKDF2", hash: "SHA-256", salt, iterations: ITERATIONS },
  material,
  { name: "AES-GCM", length: 256 },
  false,
  ["encrypt"],
);
const data = await subtle.encrypt({ name: "AES-GCM", iv }, key, new TextEncoder().encode(text));

const sealed = { iterations: ITERATIONS, salt: base64(salt), iv: base64(iv), data: base64(data) };
await writeFile(TARGET, `${JSON.stringify(sealed, null, 2)}\n`);
console.log("Encrypted LETTER.md into src/letter.json.");

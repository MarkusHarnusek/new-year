export interface Sealed {
  iterations: number;
  salt: string;
  iv: string;
  data: string;
}

const bytes = (base64: string) => Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

/**
 * Decrypts what scripts/encrypt.mjs produced. Returns null if the password is wrong:
 * AES-GCM authenticates the data, so no password or password hash has to be stored.
 */
export async function unseal(sealed: Sealed, password: string): Promise<string | null> {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password.normalize("NFC")),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  const key = await crypto.subtle.deriveKey(
    { name: "PBKDF2", hash: "SHA-256", salt: bytes(sealed.salt), iterations: sealed.iterations },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["decrypt"],
  );
  try {
    const text = await crypto.subtle.decrypt(
      { name: "AES-GCM", iv: bytes(sealed.iv) },
      key,
      bytes(sealed.data),
    );
    return new TextDecoder().decode(text);
  } catch (error) {
    if (error instanceof DOMException && error.name === "OperationError") return null;
    throw error;
  }
}

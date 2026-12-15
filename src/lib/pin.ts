const iterations = 210_000;

function encode(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCodePoint(byte);
  }
  return btoa(binary);
}

function decode(value: string): Uint8Array {
  return Uint8Array.from(atob(value), (character) => character.codePointAt(0) ?? 0);
}

async function derive(pin: string, salt: Uint8Array, rounds: number): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(pin), "PBKDF2", false, [
    "deriveBits",
  ]);
  const saltBuffer = new ArrayBuffer(salt.byteLength);
  new Uint8Array(saltBuffer).set(salt);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBuffer, iterations: rounds },
    key,
    256,
  );
  return new Uint8Array(bits);
}

export function isValidAdultPin(pin: string): boolean {
  return /^\d{4}$/u.test(pin);
}

export async function hashAdultPin(pin: string): Promise<string> {
  if (!isValidAdultPin(pin)) {
    throw new Error("PIN must contain exactly four digits");
  }
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const hash = await derive(pin, salt, iterations);
  return `pbkdf2-sha256$${iterations}$${encode(salt)}$${encode(hash)}`;
}

export async function verifyAdultPin(pin: string, stored: string): Promise<boolean> {
  if (!isValidAdultPin(pin)) {
    return false;
  }
  const [algorithm, roundsValue, saltValue, expectedValue] = stored.split("$");
  if (
    algorithm !== "pbkdf2-sha256" ||
    roundsValue === undefined ||
    saltValue === undefined ||
    expectedValue === undefined ||
    roundsValue.length === 0 ||
    saltValue.length === 0 ||
    expectedValue.length === 0
  ) {
    return false;
  }
  const rounds = Number(roundsValue);
  if (!Number.isInteger(rounds) || rounds < 100_000 || rounds > 1_000_000) {
    return false;
  }
  const actual = await derive(pin, decode(saltValue), rounds);
  const expected = decode(expectedValue);
  return (
    actual.length === expected.length && actual.every((value, index) => value === expected[index])
  );
}

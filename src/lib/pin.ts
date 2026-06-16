// Web Crypto PIN hash/verify. PBKDF2 with per-user salt.
// PIN is *not* the auth credential — it only unlocks the locally stored
// Supabase session. The session itself is the authority on access.

const STORAGE_KEY = 'blackstone.formfill.pin'

interface StoredPin {
  userId: string
  salt: string // base64
  hash: string // base64
  iter: number
}

const ITER = 120_000

function bufToBase64(buf: ArrayBuffer): string {
  const bytes = new Uint8Array(buf)
  let s = ''
  for (let i = 0; i < bytes.byteLength; i++) s += String.fromCharCode(bytes[i])
  return btoa(s)
}

function base64ToBuf(b64: string): ArrayBuffer {
  const s = atob(b64)
  const bytes = new Uint8Array(s.length)
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i)
  return bytes.buffer
}

async function derive(pin: string, saltBuf: ArrayBuffer, iter: number): Promise<ArrayBuffer> {
  const enc = new TextEncoder()
  const baseKey = await crypto.subtle.importKey(
    'raw',
    enc.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  return crypto.subtle.deriveBits(
    { name: 'PBKDF2', hash: 'SHA-256', salt: saltBuf, iterations: iter },
    baseKey,
    256,
  )
}

export async function setPinForUser(userId: string, pin: string): Promise<void> {
  if (!/^\d{4,6}$/.test(pin)) throw new Error('PIN must be 4–6 digits')
  const salt = crypto.getRandomValues(new Uint8Array(16))
  const hashBuf = await derive(pin, salt.buffer, ITER)
  const record: StoredPin = {
    userId,
    salt: bufToBase64(salt.buffer),
    hash: bufToBase64(hashBuf),
    iter: ITER,
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(record))
}

export function getStoredPinUser(): string | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const rec = JSON.parse(raw) as StoredPin
    return rec.userId ?? null
  } catch {
    return null
  }
}

export function clearStoredPin(): void {
  localStorage.removeItem(STORAGE_KEY)
}

export async function verifyPin(userId: string, pin: string): Promise<boolean> {
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) return false
  const rec = JSON.parse(raw) as StoredPin
  if (rec.userId !== userId) return false
  const saltBuf = base64ToBuf(rec.salt)
  const hashBuf = await derive(pin, saltBuf, rec.iter)
  return bufToBase64(hashBuf) === rec.hash
}

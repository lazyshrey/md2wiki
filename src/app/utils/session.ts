import crypto from 'crypto';

const ALGORITHM = 'aes-256-gcm';
const IV_LENGTH = 12;

// Derive a 256-bit key from the session secret using scrypt
function getKey(secret: string): Buffer {
  return crypto.scryptSync(secret, 'md2wiki-salt-string', 32);
}

/**
 * Encrypts a JSON payload into a secure string using AES-256-GCM.
 */
export function encryptSession(data: any, secret: string): string {
  const key = getKey(secret);
  const iv = crypto.randomBytes(IV_LENGTH);
  const cipher = crypto.createCipheriv(ALGORITHM, key, iv);

  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
  encrypted += cipher.final('hex');

  const authTag = cipher.getAuthTag();

  // Combine IV, Auth Tag, and Encrypted Text separated by colons
  return `${iv.toString('hex')}:${authTag.toString('hex')}:${encrypted}`;
}

/**
 * Decrypts an AES-256-GCM encrypted session string back to JSON.
 */
export function decryptSession(encryptedStr: string, secret: string): any | null {
  try {
    const key = getKey(secret);
    const [ivHex, authTagHex, encryptedText] = encryptedStr.split(':');

    if (!ivHex || !authTagHex || !encryptedText) return null;

    const iv = Buffer.from(ivHex, 'hex');
    const authTag = Buffer.from(authTagHex, 'hex');
    const decipher = crypto.createDecipheriv(ALGORITHM, key, iv);
    decipher.setAuthTag(authTag);

    let decrypted = decipher.update(encryptedText, 'hex', 'utf8');
    decrypted += decipher.final('utf8');

    return JSON.parse(decrypted);
  } catch (err) {
    console.error('Session decryption failed:', err);
    return null;
  }
}

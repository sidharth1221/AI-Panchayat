import { createHash, createDecipheriv } from 'crypto';

const ALGORITHM = 'aes-256-gcm';

function getKey(): Buffer {
    const secret = process.env.INTERNAL_SECRET;
    if (!secret) {
        throw new Error("INTERNAL_SECRET is not set in environment variables.");
    }
    return createHash('sha256').update(secret).digest();
}

export function decrypt(encryptedText: string): string {
    if (!encryptedText) return "";

    // Check if text is actually encrypted (has 2 colons)
    const parts = encryptedText.split(':');
    if (parts.length !== 3) {
        // Assume it's legacy plain text or invalid
        return encryptedText;
    }

    try {
        const [ivHex, tagHex, ciphertextHex] = parts;

        const iv = Buffer.from(ivHex, 'hex');
        const tag = Buffer.from(tagHex, 'hex');
        const ciphertext = Buffer.from(ciphertextHex, 'hex');

        const key = getKey();
        const decipher = createDecipheriv(ALGORITHM, key, iv);

        decipher.setAuthTag(tag);

        let decrypted = decipher.update(ciphertext);
        decrypted = Buffer.concat([decrypted, decipher.final()]);

        return decrypted.toString('utf8');
    } catch (error) {
        console.error("Decryption failed:", error);
        return "[Encrypted Data]";
    }
}

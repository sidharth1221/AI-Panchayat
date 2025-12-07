import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { createDecipheriv, createHash } from 'crypto';

// Initialize Supabase
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; // Use Service Role for backend access
const supabase = createClient(supabaseUrl, supabaseKey);

// Decryption Helper (Node.js crypto)
function decrypt(encryptedText: string) {
    try {
        const secret = process.env.INTERNAL_SECRET || 'default_secret';
        // Key derivation must match Python's PBKDF2 logic if used, or simple hashing.
        // Python code uses:
        // key = hashlib.sha256(INTERNAL_SECRET.encode()).digest()
        // cipher = AES.new(key, AES.MODE_GCM, nonce = nonce)

        // Let's replicate Python's logic exactly.
        const key = createHash('sha256').update(String(secret)).digest();

        const parts = encryptedText.split(':');
        if (parts.length !== 3) return encryptedText; // Not encrypted or invalid format

        const nonce = Buffer.from(parts[0], 'hex');
        const tag = Buffer.from(parts[1], 'hex');
        const ciphertext = Buffer.from(parts[2], 'hex');

        const decipher = createDecipheriv('aes-256-gcm', key, nonce);
        decipher.setAuthTag(tag);

        let decrypted = decipher.update(ciphertext, undefined, 'utf8');
        decrypted += decipher.final('utf8');
        return decrypted;
    } catch (e) {
        console.error("Decryption failed:", e);
        return encryptedText; // Return raw if fail
    }
}

export async function GET(request: Request) {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
        return NextResponse.json({ error: 'Missing userId' }, { status: 400 });
    }

    try {
        const { data, error } = await supabase
            .from('verdicts')
            .select('*')
            .eq('user_id', userId)
            .order('created_at', { ascending: true }) // Oldest first for chat history
            .limit(50);

        if (error) throw error;

        // Decrypt fields
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const decryptedData = (data as any[]).map((item: any) => ({
            ...item,
            prompt: decrypt(item.prompt),
            verdict: decrypt(item.verdict),
            vayu_vote: item.vayu_vote ? decrypt(item.vayu_vote) : null,
            aryabhata_vote: item.aryabhata_vote ? decrypt(item.aryabhata_vote) : null,
            chanakya_vote: item.chanakya_vote ? decrypt(item.chanakya_vote) : null,
            ramanujan_vote: item.ramanujan_vote ? decrypt(item.ramanujan_vote) : null,
            sanjaya_vote: item.sanjaya_vote ? decrypt(item.sanjaya_vote) : null,
        }));

        return NextResponse.json(decryptedData);
    } catch (e) {
        console.error(e);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

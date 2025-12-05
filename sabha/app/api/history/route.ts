import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { decrypt } from '@/lib/crypto';

export async function GET() {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        const { data: verdicts, error: dbError } = await supabase
            .from('verdicts')
            .select('*')
            .eq('user_id', user.id)
            .order('created_at', { ascending: false });

        if (dbError) {
            console.error('Database Error:', dbError);
            return NextResponse.json({ error: 'Failed to fetch history' }, { status: 500 });
        }

        // Decrypt sensitive fields
        const decryptedVerdicts = verdicts.map(v => ({
            ...v,
            prompt: decrypt(v.prompt),
            verdict: decrypt(v.verdict),
            sanjaya_vote: decrypt(v.sanjaya_vote),
            vayu_vote: decrypt(v.vayu_vote),
            aryabhata_vote: decrypt(v.aryabhata_vote),
            chanakya_vote: decrypt(v.chanakya_vote),
            ramanujan_vote: decrypt(v.ramanujan_vote),
        }));

        return NextResponse.json({ verdicts: decryptedVerdicts });

    } catch (error) {
        console.error('History API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

import { createClient } from '@/utils/supabase/server';
import { NextResponse } from 'next/server';
import { decrypt } from '@/lib/crypto';

export async function GET(
    request: Request,
    { params }: { params: Promise<{ jobId: string }> }
) {
    const jobId = (await params).jobId;

    try {
        const supabase = await createClient();

        // We don't strictly need auth check here if verdicts are public, 
        // but if we want to restrict, we can. For now, following the "Public Ledger" policy.

        const { data, error } = await supabase
            .from('verdicts')
            .select('*')
            .eq('job_id', jobId)
            .single();

        if (error) {
            // If not found, return 404 (polling continues)
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        if (!data) {
            return NextResponse.json({ error: 'Not found' }, { status: 404 });
        }

        // Decrypt sensitive fields
        const decryptedData = {
            ...data,
            prompt: decrypt(data.prompt),
            verdict: decrypt(data.verdict),
            sanjaya_vote: decrypt(data.sanjaya_vote),
            vayu_vote: decrypt(data.vayu_vote),
            aryabhata_vote: decrypt(data.aryabhata_vote),
            chanakya_vote: decrypt(data.chanakya_vote),
            ramanujan_vote: decrypt(data.ramanujan_vote),
        };

        return NextResponse.json(decryptedData);

    } catch (error) {
        console.error('Verdict API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

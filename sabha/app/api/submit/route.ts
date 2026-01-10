import { NextResponse } from 'next/server';
import { redis } from '@/lib/redis';

// Rate Limiting Constants
const RATE_LIMIT_WINDOW = 60; // 1 minute
const RATE_LIMIT_MAX_REQUESTS = 20; // 20 requests per minute

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { id, prompt, image_url, user_id, mode, history } = body;

        if (!id || !prompt) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 1. Kavacha: Rate Limiting
        // Prefer User ID for logged in users, otherwise fall back to IP
        const ip = request.headers.get('x-forwarded-for') || '127.0.0.1';
        const identifier = (user_id && user_id !== 'anon_user') ? user_id : ip;
        const rateLimitKey = `rate_limit:${identifier}`;

        const currentRequests = await redis.incr(rateLimitKey);

        if (currentRequests === 1) {
            await redis.expire(rateLimitKey, RATE_LIMIT_WINDOW);
        }

        if (currentRequests > RATE_LIMIT_MAX_REQUESTS) {
            return NextResponse.json({ error: 'Rate limit exceeded (Kavacha Protocol)' }, { status: 429 });
        }

        // 2. Push to Redis Queue
        const jobData = {
            id,
            prompt,
            image_url,
            user_id,
            mode,
            history: history || [], // Pass history to worker
            timestamp: Date.now()
        };

        await redis.rpush('panchayat_jobs', JSON.stringify(jobData));

        return NextResponse.json({ success: true, id });

    } catch (error) {
        console.error('Submission Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}

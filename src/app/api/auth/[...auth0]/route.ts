import { NextResponse } from 'next/server';

export async function GET(req: Request) {
    if (process.env.AUTH_BYPASS === 'true') {
        const url = req.url || '';
        if (url.includes('/login')) return NextResponse.json({ message: 'mock login ok' });
        if (url.includes('/logout')) return NextResponse.json({ message: 'mock logout ok' });
        if (url.includes('/me'))
            return NextResponse.json({ user: { name: 'Dev User', email: 'dev@example.com' } });
    }
    return NextResponse.json({ error: 'mock route not found' }, { status: 404 });
}
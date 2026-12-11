import { NextResponse } from 'next/server';
import { requireUserEmail } from '@/lib/auth';
import { getDashboardData } from '@/lib/queries';

export const runtime = 'nodejs';

export async function POST(request) {
    try {
        const email = await requireUserEmail();
        if (!email) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
        return NextResponse.json(await getDashboardData(email));

    } catch(err) {
        console.error('Fetch error:', err);
        return NextResponse.json({ 
            message: 'Internal server error', 
            error: err.message 
        }, { status: 500 });
    }
}

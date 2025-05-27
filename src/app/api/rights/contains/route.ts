import { NextRequest, NextResponse } from 'next/server';
import redis from '@/lib/redis';
import { Rights } from '@/types/rights';

interface HasAnyRightRequest {
  sessionId: string;
  rightIds: Rights[];
}

export async function POST(request: NextRequest) {
    try {
        const body: HasAnyRightRequest = await request.json();
        const { sessionId, rightIds } = body;

        if (!sessionId) {
            return NextResponse.json(
                { success: false, message: 'Session ID is required' },
                { status: 400 }
            );
        }

        if (!Array.isArray(rightIds) || rightIds.length === 0) {
            return NextResponse.json(
                { success: false, message: 'Right IDs array is required' },
                { status: 400 }
            );
        }
        
        const sessionExists = await redis.exists(sessionId);
        if (!sessionExists) {
            return NextResponse.json(
                { success: false, message: 'Session not found.' },
                { status: 400 }
            );
        }
        
        for (const rightId of rightIds) {
            const hasRight = await redis.sismember(`${sessionId}:rights`, rightId.toString());
            if (hasRight) {
                return NextResponse.json({ hasRights: true });
            }
        }
        return NextResponse.json({ hasRights: false });
    } catch (error) {
        console.error('Error checking rights:', error);
        return NextResponse.json(
            { success: false, message: 'Error checking rights' },
            { status: 500 }
        );
    }
}
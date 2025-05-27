import { NextRequest, NextResponse } from 'next/server';
import redis from '@/lib/redis';
import { Rights } from '@/types/rights';

interface HasRightRequest {
  sessionId: string;
  rightIds: Rights | Rights[];
}

export async function POST(request: NextRequest) {
    try {
        const body: HasRightRequest = await request.json();
        const { sessionId, rightIds } = body;

        if (!sessionId) {
            return NextResponse.json(
                { success: false, message: 'Session ID is required' },
                { status: 400 }
            );
        }

        if (rightIds === undefined || rightIds === null) {
            return NextResponse.json(
                { success: false, message: 'Right ID(s) are required' },
                { status: 400 }
            );
        }

        const rightIdsArray = Array.isArray(rightIds) ? rightIds : [rightIds];
        
        const sessionExists = await redis.exists(sessionId);
        if (!sessionExists) {
            return NextResponse.json(
                { success: false, message: 'Session not found.' },
                { status: 400 }
            );
        }
        
        for (const rightId of rightIdsArray) {
            const hasRight = await redis.sismember(`${sessionId}:rights`, rightId.toString());
            if (!hasRight) {
                return NextResponse.json({ hasRights: false });
            }
        }
        return NextResponse.json({ hasRights: true });
    } catch (error) {
        console.error('Error checking rights:', error);
        return NextResponse.json(
            { success: false, message: 'Error checking rights' },
            { status: 500 }
        );
    }
}
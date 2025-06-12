import { NextRequest, NextResponse } from 'next/server';
import redis from '@/lib/redis';
import { Rights } from '@/types/rights';

interface FilterRightsRequest {
  sessionId: string;
  rightIds: Rights[];
}

export async function POST(request: NextRequest) {
  try {
    const body: FilterRightsRequest = await request.json();
    const { sessionId, rightIds } = body;

    // Validation
    if (!sessionId || !Array.isArray(rightIds)) {
      return NextResponse.json(
        { success: false, message: 'sessionId and rightIds[] are required' },
        { status: 400 }
      );
    }

    // Check if session exists
    const sessionExists = await redis.exists(sessionId);
    if (!sessionExists) {
      return NextResponse.json(
        { success: false, message: 'Session not found.' },
        { status: 400 }
      );
    }

    // Fetch user rights from Redis
    const userRights = await redis.smembers(`${sessionId}:rights`);
    const userRightsSet = new Set(userRights.map(Number));

    // Filter only matched rights
    const matchedRights = rightIds.filter((id) => userRightsSet.has(id));
    return NextResponse.json({ matchedRights });
  } catch (error) {
    console.error('Error filtering rights:', error);
    return NextResponse.json(
      { success: false, message: 'Error filtering rights' },
      { status: 500 }
    );
  }
}

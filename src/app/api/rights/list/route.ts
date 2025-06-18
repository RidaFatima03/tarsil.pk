import { NextRequest, NextResponse } from "next/server";
import redis from "@/lib/redis";

export async function GET(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const sessionId = url.searchParams.get("sessionId");

        if (!sessionId) {
            return NextResponse.json(
                { success: false, message: "Session ID is required" },
                { status: 400 },
            );
        }

        const userRights = await redis.smembers(`${sessionId}:rights`);

        return NextResponse.json({
            success: true,
            rights: userRights.map(Number),
        });
    } catch (error) {
        console.error("Error fetching user rights:", error);
        return NextResponse.json(
            { success: false, message: "An error occurred" },
            { status: 500 },
        );
    }
}

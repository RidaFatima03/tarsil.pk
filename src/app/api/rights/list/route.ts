import { NextRequest, NextResponse } from "next/server";
import { getUserRights } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const sessionId = url.searchParams.get("sessionId");

        if (!sessionId) {
            return NextResponse.json(
                { success: false, message: 'Session ID is required' },
                { status: 400 }
            );
        }

        const userRights = await getUserRights(sessionId);

        return NextResponse.json({
            success: true,
            rights: userRights
        });
    } catch (error) {
        console.error("Error fetching user rights:", error);
        return NextResponse.json(
            { success: false, message: "An error occurred" },
            { status: 500 }
        );
    }
}
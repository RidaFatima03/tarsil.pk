import { NextRequest, NextResponse } from "next/server";
import { deleteSession } from "@/lib/redis";

export async function POST(req: NextRequest) {
    const sessionId = req.cookies.get("sessionId")?.value;

    if (!sessionId) {
        return NextResponse.json(
            { success: false, message: "No session found" },
            { status: 400 },
        );
    }

    try {
        await deleteSession(sessionId);

        const response = NextResponse.json({
            success: true,
            message: "Logged out",
        });

        response.cookies.delete("sessionId");
        response.cookies.delete("token");

        return response;
    } catch (err) {
        console.error("Logout error:", err);
        return NextResponse.json(
            { success: false, message: "Logout failed" },
            { status: 500 },
        );
    }
}

import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

async function handleRequest(request: NextRequest, method: string, pathSegments: string[]) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return NextResponse.json({ error: "No token found" }, { status: 401});
        }

        const path = pathSegments.join("/");
        const { searchParams } = new URL(request.url);
        const queryString = searchParams.toString();
        const externalUrl = `https://api.tarsil.pk/api/${path}${queryString ? `?${queryString}` : ""}`;

        const requestOptions: RequestInit = {
            method,
            headers: {
                "Authorization": `Bearer ${token}`,
                "Content-Type": 'application/json'
            },
        };

        if (method === "POST" || method === "PUT") {
            requestOptions.body = await request.text();
        }

        const response = await fetch (externalUrl, requestOptions);
        const data = await response.json();

        return NextResponse.json(data);
    } catch (error) {
        console.error("Proxy error:", error);
        return NextResponse.json({ error: "Something went wrong" }, { status: 500 });
    }
}

export async function GET(request: NextRequest, { params }: { params: { path: string[] } }) {
    return handleRequest(request, 'GET', params.path);
}

export async function POST(request: NextRequest, { params }: { params: { path: string[] } }) {
    return handleRequest(request, 'POST', params.path);
}

export async function PUT(request: NextRequest, { params }: { params: { path: string[] } }) {
    return handleRequest(request, 'PUT', params.path);
}

export async function DELETE(request: NextRequest, { params }: { params: { path: string[] } }) {
    return handleRequest(request, 'DELETE', params.path);
}
import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

async function handleRequest(
    request: NextRequest,
    method: string,
    pathSegments: string[],
) {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get("token")?.value;

        if (!token) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const path = pathSegments.join("/");
        const { searchParams } = new URL(request.url);
        const queryString = searchParams.toString();
        const fullUrl = `https://api.tarsil.pk/api/${path}${queryString ? `?${queryString}` : ""}`;
        console.log(fullUrl);

        const requestOptions: RequestInit = {
            method,
            headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
            },
        };

        if (method === "POST" || method === "PUT") {
            requestOptions.body = await request.text();
        }

        const response = await fetch(fullUrl, requestOptions);

        if (!response.ok) {
            return NextResponse.json(
                { error: `External API error: ${response.statusText}` },
                { status: response.status },
            );
        }

        const contentType = response.headers.get("content-type");

        if (
            contentType?.startsWith("image/") ||
            contentType?.startsWith("octet-stream")
        ) {
            const arrayBuffer = await response.arrayBuffer();
            return new NextResponse(arrayBuffer, {
                status: response.status,
                headers: {
                    "Content-Type": contentType,
                    "Content-Length":
                        response.headers.get("content-length") || "",
                },
            });
        } else {
            const data = await response.json();
            return NextResponse.json(data);
        }
    } catch (error) {
        console.error("Proxy error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 },
        );
    }
}

export async function GET(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const resolvedParams = await params;
    return handleRequest(request, "GET", resolvedParams.path);
}

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const resolvedParams = await params;
    return handleRequest(request, "POST", resolvedParams.path);
}

export async function PUT(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const resolvedParams = await params;
    return handleRequest(request, "PUT", resolvedParams.path);
}

export async function DELETE(
    request: NextRequest,
    { params }: { params: Promise<{ path: string[] }> },
) {
    const resolvedParams = await params;
    return handleRequest(request, "DELETE", resolvedParams.path);
}

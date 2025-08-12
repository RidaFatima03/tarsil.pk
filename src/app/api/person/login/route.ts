import { NextRequest, NextResponse } from "next/server";
import redis from "@/lib/redis";
import { v4 as uuidv4 } from "uuid";

interface UserData {
    personId: number;
    name: string;
    companyId: number;
    companyName: string;
    companyPhoneNo: string;
    companyAddress: string;
    companyNTN: string;
    companySTRN: string;
    domainName: string;
    countryRegion: string;
    industryId: number;
    personTypeId: number;
    fbrPosId: string;
    rights: string;
    isMessageToCustomerEnabled: boolean;
    isCompanySetupCompleted: boolean;
    isPasswordSet: boolean;
    isCompanyEmailVerified: boolean;
    isCompanyPhoneVerified: boolean;
    resetPassword: boolean;
    haveNonDisposableItem: boolean;
    haveMultipleNonDisposableItems: boolean;
    email: string;
    phoneNo: string;
    address: string;
    latLng: string;
    token: string;
    tokenExpiresInSeconds: number;
    refreshToken: string;
}

interface LoginResponse {
    status: string;
    statusCode: number;
    data: UserData;
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { username, password } = body;

        if (!username || !password) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Username and password are required",
                },
                { status: 400 },
            );
        }

        // Build the URL with query parameters
        const loginUrl = new URL("https://api.tarsil.pk/api/person/login");
        loginUrl.searchParams.append("username", username);
        loginUrl.searchParams.append("password", password);

        // Call external API directly
        const loginResponse = await fetch(loginUrl.toString(), {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!loginResponse.ok) {
            return NextResponse.json(
                { success: false, message: "Login failed" },
                { status: 401 },
            );
        }

        const loginData: LoginResponse = await loginResponse.json();

        if (loginData.status !== "Success") {
            return NextResponse.json(
                { success: false, message: "Login failed" },
                { status: 401 },
            );
        }

        const userData = loginData.data;
        const sessionId = uuidv4();

        await storeUserSessionInRedis(sessionId, userData);

        const response = NextResponse.json({
            success: true,
            message: "Login successful",
        });

        response.cookies.set("sessionId", sessionId, {
            path: "/",
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: userData.tokenExpiresInSeconds,
            httpOnly: true,
        });

        response.cookies.set("token", userData.token, {
            path: "/",
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: userData.tokenExpiresInSeconds,
            httpOnly: true,
        });

        response.cookies.set("refreshToken", userData.refreshToken, {
            path: "/",
            secure: process.env.NODE_ENV === "production",
            sameSite: "strict",
            maxAge: 24 * 60 * 60, // 1 day
            httpOnly: true,
        });


        return response;
    } catch (error: unknown) {
        console.error("Login error:", error);

        return NextResponse.json(
            { success: false, message: "An error occurred during login" },
            { status: 500 },
        );
    }
}

async function storeUserSessionInRedis(
    sessionId: string,
    userData: UserData,
): Promise<void> {
    try {
        await redis.hset(sessionId, {
            personId: userData.personId,
            name: userData.name,
            companyId: userData.companyId,
            companyName: userData.companyName,
            companyPhoneNo: userData.companyPhoneNo,
            companyAddress: userData.companyAddress,
            companyNTN: userData.companyNTN,
            companySTRN: userData.companySTRN,
            domainName: userData.domainName,
            countryRegion: userData.countryRegion,
            industryId: userData.industryId,
            personTypeId: userData.personTypeId,
            fbrPosId: userData.fbrPosId,
            isMessageToCustomerEnabled: userData.isMessageToCustomerEnabled,
            isCompanySetupCompleted: userData.isCompanySetupCompleted,
            isPasswordSet: userData.isPasswordSet,
            isCompanyEmailVerified: userData.isCompanyEmailVerified,
            isCompanyPhoneVerified: userData.isCompanyPhoneVerified,
            resetPassword: userData.resetPassword,
            haveNonDisposableItem: userData.haveNonDisposableItem,
            haveMultipleNonDisposableItems:
                userData.haveMultipleNonDisposableItems,
            email: userData.email,
            phoneNo: userData.phoneNo,
            address: userData.address,
            latLng: userData.latLng,
            token: userData.token,
            refreshToken: userData.refreshToken,
        });

        if (userData.rights) {
            const rightsArray = userData.rights.split(",");
            if (rightsArray.length > 0) {
                await redis.sadd(`${sessionId}:rights`, ...rightsArray);
            }
        }

        await redis.expire(sessionId, userData.tokenExpiresInSeconds);
        await redis.expire(
            `${sessionId}:rights`,
            userData.tokenExpiresInSeconds,
        );
    } catch (error) {
        console.error("Failed to store session in Redis:", error);
        throw error;
    }
}

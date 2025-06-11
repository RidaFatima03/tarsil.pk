import { NextRequest, NextResponse } from 'next/server';
import apiService from '@/lib/api-service';
import redis from "@/lib/redis";
import { v4 as uuidv4 } from "uuid";
import { AxiosError } from 'axios';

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
                { success: false, message: 'Username and password are required' },
                { status: 400 }
            );
        }

        const loginResponse = await apiService.get<LoginResponse>('/person/login', { username, password }, false);

        if (loginResponse.status !== 'Success') {
        return NextResponse.json(
            { success: false, message: 'Login failed' },
            { status: 401 }
        );
        }

        const userData = loginResponse.data;
        const sessionId = uuidv4();

        await storeUserSessionInRedis(sessionId, userData);

        return NextResponse.json({
            success: true,
            sessionId: sessionId,
            token: userData.token,
        });
    } catch (error: unknown) {
        console.error('Login error:', error);
        
        if (error instanceof AxiosError && error.response) {
        return NextResponse.json(
            { success: false, message: error.response.data?.message || 'Login failed' },
            { status: error.response.status || 401 }
        );
        } else if (error instanceof AxiosError && error.request) {
        return NextResponse.json(
            { success: false, message: 'No response from authentication server' },
            { status: 503 }
        );
        } else {
        return NextResponse.json(
            { success: false, message: 'An error occurred during login' },
            { status: 500 }
        );
        }
    }
}

async function storeUserSessionInRedis(sessionId: string, userData: UserData): Promise<void> {
    try {
        await redis.hset(
            sessionId,
            {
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
                haveMultipleNonDisposableItems: userData.haveMultipleNonDisposableItems,
                email: userData.email,
                phoneNo: userData.phoneNo,
                address: userData.address,
                latLng: userData.latLng,
                token: userData.token,
                refreshToken: userData.refreshToken,
            }
        );

        if (userData.rights) {
            const rightsArray = userData.rights.split(",");
            if (rightsArray.length > 0) {
                await redis.sadd(`${sessionId}:rights`, ...rightsArray);
            }
        }

        await redis.expire(sessionId, userData.tokenExpiresInSeconds);
        await redis.expire(`${sessionId}:rights`, userData.tokenExpiresInSeconds);

    } catch (error) {
        console.error("Failed to store session in Redis:", error);
        throw error;
    }
}
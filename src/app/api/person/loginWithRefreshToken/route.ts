// src/app/api/person/loginWithRefreshToken/route.ts
import { NextRequest, NextResponse } from "next/server";
import redis from "@/lib/redis";
import { v4 as uuidv4 } from "uuid";

const ONE_HOUR = 60 * 60;
const ONE_DAY = 24 * 60 * 60;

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
  tokenExpiresInSeconds: number | null; // present in API, unused here
  refreshToken: string;
}

interface RefreshResponse {
  status: string;
  statusCode: number;
  data: UserData;
}

async function storeUserSessionInRedis(
  sessionId: string,
  user: UserData
): Promise<void> {
  await redis.hset(sessionId, {
    personId: user.personId,
    name: user.name,
    companyId: user.companyId,
    companyName: user.companyName,
    companyPhoneNo: user.companyPhoneNo,
    companyAddress: user.companyAddress,
    companyNTN: user.companyNTN,
    companySTRN: user.companySTRN,
    domainName: user.domainName,
    countryRegion: user.countryRegion,
    industryId: user.industryId,
    personTypeId: user.personTypeId,
    fbrPosId: user.fbrPosId,
    isMessageToCustomerEnabled: user.isMessageToCustomerEnabled,
    isCompanySetupCompleted: user.isCompanySetupCompleted,
    isPasswordSet: user.isPasswordSet,
    isCompanyEmailVerified: user.isCompanyEmailVerified,
    isCompanyPhoneVerified: user.isCompanyPhoneVerified,
    resetPassword: user.resetPassword,
    haveNonDisposableItem: user.haveNonDisposableItem,
    haveMultipleNonDisposableItems: user.haveMultipleNonDisposableItems,
    email: user.email,
    phoneNo: user.phoneNo,
    address: user.address,
    latLng: user.latLng,
    token: user.token,
    refreshToken: user.refreshToken,
  });

  if (user.rights) {
    const rightsArray = user.rights
      .split(",")
      .map((r) => r.trim())
      .filter(Boolean);
    if (rightsArray.length > 0) {
      await redis.sadd(`${sessionId}:rights`, ...rightsArray);
    }
  }

  await redis.expire(sessionId, ONE_HOUR);
  await redis.expire(`${sessionId}:rights`, ONE_HOUR);
}

export async function POST(request: NextRequest) {
  try {
    // refresh token from cookie (preferred) or body (fallback)
    const cookieRefresh = request.cookies.get("refreshToken")?.value;
    let bodyRefresh: string | undefined;
    try {
      const body = await request.json();
      bodyRefresh = body?.refreshToken;
    } catch {
      /* no body */
    }

    const refreshToken = cookieRefresh || bodyRefresh;
    if (!refreshToken) {
      return NextResponse.json(
        { success: false, message: "Refresh token is required" },
        { status: 400 }
      );
    }

    const url = new URL("https://api.tarsil.pk/api/person/LoginWithRefreshToken");
    url.searchParams.set("token", refreshToken);

    const backendRes = await fetch(url.toString(), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      cache: "no-store",
    });

    if (!backendRes.ok) {
      // hard-fail: clear all cookies and session
      const resp = NextResponse.json(
        { success: false, message: "LoginWithRefreshToken failed" },
        { status: 401 }
      );
      const existingSessionId = request.cookies.get("sessionId")?.value;
      if (existingSessionId) {
        try {
          await redis.del(existingSessionId, `${existingSessionId}:rights`);
        } catch {}
        resp.cookies.set("sessionId", "", { path: "/", maxAge: 0 });
      }
      resp.cookies.set("token", "", { path: "/", maxAge: 0 });
      resp.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
      return resp;
    }

    const payload: RefreshResponse = await backendRes.json();
    if (payload.status !== "Success" || !payload.data) {
      const resp = NextResponse.json(
        { success: false, message: "LoginWithRefreshToken failed" },
        { status: 401 }
      );
      const existingSessionId = request.cookies.get("sessionId")?.value;
      if (existingSessionId) {
        try {
          await redis.del(existingSessionId, `${existingSessionId}:rights`);
        } catch {}
        resp.cookies.set("sessionId", "", { path: "/", maxAge: 0 });
      }
      resp.cookies.set("token", "", { path: "/", maxAge: 0 });
      resp.cookies.set("refreshToken", "", { path: "/", maxAge: 0 });
      return resp;
    }

    const user = payload.data;

    // reuse sessionId if present; otherwise create one
    const existingSessionId = request.cookies.get("sessionId")?.value;
    const sessionId = existingSessionId || uuidv4();

    await storeUserSessionInRedis(sessionId, user);

    const response = NextResponse.json({
      success: true,
      message: existingSessionId
        ? "Session refreshed via refresh token"
        : "Session created via refresh token",
    });

    // session cookie (1 hour)
    response.cookies.set("sessionId", sessionId, {
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: ONE_HOUR,
      httpOnly: true,
    });

    // access token cookie (1 hour)
    response.cookies.set("token", user.token, {
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: ONE_HOUR,
      httpOnly: true,
    });

    // refresh token cookie (1 day)
    response.cookies.set("refreshToken", user.refreshToken, {
      path: "/",
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      maxAge: ONE_DAY,
      httpOnly: true,
    });

    return response;
  } catch (err) {
    console.error("loginWithRefreshToken error:", err);
    return NextResponse.json(
      { success: false, message: "An error occurred during LoginWithRefreshToken" },
      { status: 500 }
    );
  }
}

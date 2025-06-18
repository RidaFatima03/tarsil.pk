import { Rights } from "@/types/rights";
import redis from "@/lib/redis";

export async function getUserRights(sessionId: string): Promise<string[]> {
    try {
        const userRights = await redis.smembers(`${sessionId}:rights`);
        return userRights;
    } catch (error) {
        console.error("Error fetching user rights:", error);
        return [];
    }
}

export async function filterUserRights(
    sessionId: string,
    rightsToCheck: Rights[],
): Promise<Set<Rights>> {
    try {
        const userRights = await redis.smembers(`${sessionId}:rights`);
        const userRightsSet = new Set(userRights.map(Number));

        const rightIds = rightsToCheck.map((right) => Number(right));

        const matchedRights = rightIds.filter((id) => userRightsSet.has(id));

        return new Set(matchedRights as Rights[]);
    } catch (error) {
        console.error("Error filtering user rights:", error);
        return new Set();
    }
}

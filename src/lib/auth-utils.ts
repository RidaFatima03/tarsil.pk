import redis from "./redis";

export async function getUserRights(sessionId: string): Promise<number[]> {
    try {
        const userData = await redis.get(sessionId);

        if (!userData) {
            console.log("No session found for session ID", sessionId);
            return [];
        }

        const parsedUserData = JSON.parse(userData);

        if (parsedUserData.rights) {
            return parsedUserData.rights.split(",").map(Number);
        }

        return  []
    } catch (error) {
        console.error("Error getting user rights:", error);
        return [];
    }
}
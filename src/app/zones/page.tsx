import { Rights } from "@/types/rights";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { filterUserRights } from "@/lib/rights";
import ZonesTable from "@/components/zones/ZonesTable";

export default async function Zones() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;

    if (!sessionId) {
        console.error("Session ID unavailable.");
        return <div></div>;
    }

    const zonesRights = await filterUserRights(sessionId, [Rights.ManageZones]);

    if (!zonesRights.has(Rights.ManageZones)) {
        redirect("/access-denied");
    }

    return <ZonesTable />;
}

import { Rights } from "@/types/rights";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { filterUserRights } from "@/lib/rights";
import { Box } from "@mui/material";
import CustomersVendorsTable from "@/components/customers_vendors/CustomersVendorsTable";

export default async function CustomersVendorsPage() {
    const cookieStore = cookies();
    const sessionId = (await cookieStore).get("sessionId")?.value;

    if (!sessionId) {
        console.error("Session ID unavailable.");
        return <div></div>;
    }

    const rights = await filterUserRights(sessionId, [
        Rights.ManageCustomers,
        Rights.ManageVendors,
    ]);

    if (!rights.has(Rights.ManageCustomers) && !rights.has(Rights.ManageVendors)) {
        redirect("/access-denied");
    }

    return (
        <Box p={2}>
            <CustomersVendorsTable rights={rights} />
        </Box>
    );
}

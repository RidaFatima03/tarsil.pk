import { Rights } from "@/types/rights";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { filterUserRights } from "@/lib/rights";
import ItemsTable from "@/components/items/ItemsTable";
import { Box } from "@mui/material";

export default async function Items() {
    const cookieStore = await cookies();
    const sessionId = cookieStore.get("sessionId")?.value;

    if (!sessionId) {
        console.error("Session ID unavailable.");
        return <div></div>;
    }

    const itemsRights = await filterUserRights(sessionId, [
        Rights.ManageItems,
        Rights.AddItemDetail,
        Rights.AddNonDisposableItem,
        Rights.ChangeItemType,
        Rights.SetItemDiscount,
        Rights.SetItemGST,
        Rights.ManageItemOpeningStock,
        Rights.SetItemMakeModel,
        Rights.AddBarcodeNoInItem,
        Rights.AddFinishedGoodItem,
        Rights.AddRawMaterialItem,
        Rights.AddServiceItem,
        Rights.AddRecurringServiceItem,
    ]);

    console.log(itemsRights);

    if (!itemsRights.has(Rights.ManageItems)) {
        redirect("/access-denied");
    }

    return (
        <Box p={2}>
            <ItemsTable rights={itemsRights} />
        </Box>
    );
}

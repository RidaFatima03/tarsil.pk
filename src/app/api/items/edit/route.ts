import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { filterUserRights } from "@/lib/rights";
import { Rights } from "@/types/rights";

interface ItemPayload {
    itemId: number;
    itemName: string;
    price: number;
    isDefault: number;
    itemTypeId: number;
    purchasePrice: number;
    barcodeNo?: string;
    openingStock?: number;
    openingPurchasePrice?: number;
    make?: string;
    model?: string;
    gstPercentage?: number;
    priceIncludesGST?: number;
    itemDetails: Array<{
        containedItemId: number;
        quantity: number;
        nonDisposable?: boolean;
    }>;
}

function validateItemPayload(
    payload: ItemPayload,
    userRights: Set<Rights>,
): { isValid: boolean; violations: string[] } {
    const violations: string[] = [];

    // Check GST fields
    if (
        (payload.gstPercentage !== undefined ||
            payload.priceIncludesGST !== undefined) &&
        !userRights.has(Rights.SetItemGST)
    ) {
        violations.push("User not authorized to set GST information");
    }

    // Check opening stock
    if (
        (payload.openingStock !== undefined ||
            payload.openingPurchasePrice !== undefined) &&
        !userRights.has(Rights.ManageItemOpeningStock)
    ) {
        violations.push("User not authorized to set opening stock");
    }

    // Check make/model
    if (
        (payload.make !== undefined || payload.model !== undefined) &&
        !userRights.has(Rights.SetItemMakeModel)
    ) {
        violations.push("User not authorized to set make/model");
    }

    // Check barcode
    if (
        payload.barcodeNo !== undefined &&
        !userRights.has(Rights.AddBarcodeNoInItem)
    ) {
        violations.push("User not authorized to set barcode");
    }

    // Check item details
    if (
        payload.itemDetails?.length > 0 &&
        !userRights.has(Rights.AddItemDetail)
    ) {
        violations.push("User not authorized to add item composition");
    }

    // Check non-disposable items
    if (
        payload.itemDetails?.some((d) => d.nonDisposable === true) &&
        !userRights.has(Rights.AddNonDisposableItem)
    ) {
        violations.push("User not authorized to set non-disposable items");
    }

    return {
        isValid: violations.length === 0,
        violations,
    };
}

export async function POST(request: NextRequest) {
    try {
        const cookieStore = await cookies();
        const sessionId = cookieStore.get("sessionId")?.value;

        if (!sessionId) {
            return NextResponse.json(
                { status: "Error", message: "Unauthorized" },
                { status: 401 },
            );
        }

        // Get user's actual rights from server
        const userRights = await filterUserRights(sessionId, [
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

        const payload: ItemPayload = await request.json();

        // Validate payload against user's actual rights
        const validation = validateItemPayload(payload, userRights);

        if (!validation.isValid) {
            console.warn(
                `Security violation by user ${sessionId}:`,
                validation.violations,
            );
            return NextResponse.json(
                { status: "Error", message: "Invalid request" },
                { status: 400 },
            );
        }

        const token = cookieStore.get("token")?.value;
        const response = await fetch(
            "https://api.tarsil.pk/api/item/edititem",
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            },
        );
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        return NextResponse.json(result);
    } catch (error) {
        console.error("Error in item update:", error);
        return NextResponse.json(
            { status: "Error", message: "Internal server error" },
            { status: 500 },
        );
    }
}

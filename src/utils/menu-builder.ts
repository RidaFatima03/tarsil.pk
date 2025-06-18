import { uniqueId } from "lodash";
import { Rights } from "@/types/rights";

interface MenuItem {
    navlabel?: boolean;
    id: string;
    title: string;
    href?: string;
    pages?: MenuItem[];
}

export async function filterRights(
    sessionId: string,
    neededRights: Rights[],
): Promise<Set<Rights>> {
    try {
        const response = await fetch("/api/rights/filter", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ sessionId, rightIds: neededRights }),
        });

        if (!response.ok) {
            console.error("Failed to fetch filtered rights");
            return new Set();
        }

        const { matchedRights } = await response.json();
        return new Set(matchedRights);
    } catch (error) {
        console.error("Error fetching filtered rights:", error);
        return new Set();
    }
}

export async function buildMenu(sessionId: string) {
    if (!sessionId) {
        return [];
    }

    const neededRights: Rights[] = [
        Rights.ViewDashboard,
        Rights.ViewTrackboard,
        Rights.ManageZones,
        Rights.ManageCustomers,
        Rights.ManageVendors,
        Rights.ManageItems,
        Rights.ManageRoles,
        Rights.ManageUsers,
        Rights.ManageChartOfAccounts,
        Rights.AddSaleDocument,
        Rights.AddSaleOrderDocument,
        Rights.AddSaleQuotationDocument,
        Rights.AddSaleReturn,
        Rights.AddRecoveryDocument,
        Rights.AddExpenseVoucher,
        Rights.AddPurchaseOrderDocument,
        Rights.AddPurchaseDocument,
        Rights.AddPurchaseReturn,
        Rights.AddPaymentDocument,
        Rights.AddAdjustmentDocument,
        Rights.AddStockTransferDocument,
        Rights.AddProductionDocument,
        Rights.AddWastageDocument,
        Rights.AddCourierBookingDocument,
        Rights.AddVoucher,
        Rights.AddDebitNote,
        Rights.AddCreditNote,
        Rights.ViewSaleReport,
        Rights.ViewPurchaseReport,
        Rights.ViewPartyLedgerReport,
        Rights.ViewItemLedgerReport,
        Rights.ViewStockReport,
        Rights.ViewPartiesListReport,
        Rights.ViewPayablesReport,
        Rights.ViewReceivablesReport,
        Rights.ViewExpenseReport,
        Rights.ViewCashFlowReport,
        Rights.ViewGeneralLedgerReport,
        Rights.SendMessage,
        Rights.SendWhatsAppMessage,
    ];

    const rightsSet = await filterRights(sessionId, neededRights);

    const menuItems: MenuItem[] = [];

    if (
        rightsSet.has(Rights.ViewDashboard) ||
        rightsSet.has(Rights.ViewTrackboard)
    ) {
        menuItems.push({
            navlabel: true,
            id: uniqueId(),
            title: "Overview",
        });
    }

    if (rightsSet.has(Rights.ViewDashboard)) {
        menuItems.push({
            id: uniqueId(),
            title: "Dashboard",
            href: "/dashboard",
        });
    }

    if (rightsSet.has(Rights.ViewTrackboard)) {
        menuItems.push({
            id: uniqueId(),
            title: "Trackboard",
            href: "/trackboard",
        });
    }

    menuItems.push({
        navlabel: true,
        id: uniqueId(),
        title: "Management",
    });

    const adminPages: MenuItem[] = [];

    if (rightsSet.has(Rights.ManageZones)) {
        adminPages.push({
            id: uniqueId(),
            title: "Zones",
            href: "/zones",
        });
    }

    if (
        rightsSet.has(Rights.ManageCustomers) &&
        rightsSet.has(Rights.ManageVendors)
    ) {
        adminPages.push({
            id: uniqueId(),
            title: "Customers/Vendors",
            href: "/parties",
        });
    } else if (rightsSet.has(Rights.ManageCustomers)) {
        adminPages.push({
            id: uniqueId(),
            title: "Customers",
            href: "/parties",
        });
    } else if (rightsSet.has(Rights.ManageVendors)) {
        adminPages.push({
            id: uniqueId(),
            title: "Vendors",
            href: "/parties",
        });
    }

    if (rightsSet.has(Rights.ManageItems)) {
        adminPages.push({
            id: uniqueId(),
            title: "Items",
            href: "/items",
        });
    }

    if (rightsSet.has(Rights.ManageRoles)) {
        adminPages.push({
            id: uniqueId(),
            title: "Roles",
            href: "/roles",
        });
    }

    if (rightsSet.has(Rights.ManageUsers)) {
        adminPages.push({
            id: uniqueId(),
            title: "Users (Staff)",
            href: "/users",
        });
    }

    if (rightsSet.has(Rights.ManageChartOfAccounts)) {
        adminPages.push({
            id: uniqueId(),
            title: "Chart of Accounts",
            href: "/chartofaccts",
        });
    }

    if (adminPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Administration",
            pages: adminPages,
        });
    }

    const operPages: MenuItem[] = [];

    const ops: [Rights, string, string][] = [
        [Rights.AddSaleDocument, "Sale", "/sale"],
        [Rights.AddSaleOrderDocument, "Sale Order", "/saleorder"],
        [Rights.AddSaleQuotationDocument, "Sale Quotation", "/salequot"],
        [Rights.AddSaleReturn, "Sale Return", "/saleret"],
        [Rights.AddRecoveryDocument, "Collection (Recovery)", "/recovery"],
        [Rights.AddExpenseVoucher, "Expense", "/expense"],
        [Rights.AddPurchaseOrderDocument, "Purchase Order", "/purorder"],
        [Rights.AddPurchaseDocument, "Purchase", "/purchase"],
        [Rights.AddPurchaseReturn, "Purchase Return", "/purret"],
        [Rights.AddPaymentDocument, "Payment", "/payment"],
        [Rights.AddAdjustmentDocument, "Adjustment", "/adjustment"],
        [Rights.AddStockTransferDocument, "Stock Management", "/stockman"],
        [Rights.AddProductionDocument, "Production", "/prod"],
        [Rights.AddWastageDocument, "Breakage/Wastage", "/wastage"],
        [Rights.AddCourierBookingDocument, "Courier Booking", "/courbook"],
    ];

    for (const [right, title, href] of ops) {
        if (rightsSet.has(right as Rights)) {
            operPages.push({
                id: uniqueId(),
                title,
                href,
            });
        }
    }

    if (operPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Operations",
            pages: operPages,
        });
    }

    const finPages: MenuItem[] = [];

    if (rightsSet.has(Rights.AddVoucher)) {
        finPages.push({
            id: uniqueId(),
            title: "Cash Payment Voucher",
            href: "/cpv",
        });
        finPages.push({
            id: uniqueId(),
            title: "Bank Payment Voucher",
            href: "/bpv",
        });
        finPages.push({
            id: uniqueId(),
            title: "Cash Receipt Voucher",
            href: "/crv",
        });
        finPages.push({
            id: uniqueId(),
            title: "Bank Receipt Voucher",
            href: "/brv",
        });
        finPages.push({
            id: uniqueId(),
            title: "Journal Voucher (JV)",
            href: "/jv",
        });
    }

    if (rightsSet.has(Rights.AddDebitNote)) {
        finPages.push({
            id: uniqueId(),
            title: "Debit Note",
            href: "/dnv",
        });
    }

    if (rightsSet.has(Rights.AddCreditNote)) {
        finPages.push({
            id: uniqueId(),
            title: "Credit Note",
            href: "/cnv",
        });
    }

    if (finPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Finances",
            pages: finPages,
        });
    }

    if (
        [
            Rights.ViewSaleReport,
            Rights.ViewPurchaseReport,
            Rights.ViewPartyLedgerReport,
            Rights.ViewItemLedgerReport,
            Rights.ViewStockReport,
            Rights.ViewPartiesListReport,
            Rights.ViewPayablesReport,
            Rights.ViewReceivablesReport,
            Rights.ViewExpenseReport,
            Rights.ViewCashFlowReport,
            Rights.ViewGeneralLedgerReport,
        ].some((r) => rightsSet.has(r))
    ) {
        menuItems.push({
            id: uniqueId(),
            title: "Reports",
            href: "/reports",
        });
    }

    if (
        rightsSet.has(Rights.SendMessage) ||
        rightsSet.has(Rights.SendWhatsAppMessage)
    ) {
        menuItems.push({
            id: uniqueId(),
            title: "Communication",
            href: "/communication",
        });
    }

    menuItems.push({
        navlabel: true,
        id: uniqueId(),
        title: "Training",
    });

    menuItems.push({
        id: uniqueId(),
        title: "Training Videos",
        href: "/training",
    });

    return menuItems;
}

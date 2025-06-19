import { uniqueId } from "lodash";
import { Rights } from "@/types/rights";

import {
    IconLayoutDashboard,
    IconMap2,
    IconBulb,
    IconReportAnalytics,
    IconReceipt2,
    IconAdjustments,
    IconSettings,
    IconFileText,
    IconPoint,
} from "@tabler/icons-react";

const iconMap: Record<string, React.ElementType> = {
    Dashboard: IconLayoutDashboard,
    Trackboard: IconMap2,
    Adjustment: IconAdjustments,
    Administration: IconSettings,
    Operations: IconFileText,
    Finances: IconReceipt2,
    Reports: IconReportAnalytics,
    "Training Videos": IconBulb,
};

export interface MenuItem {
    navlabel?: boolean;
    id: string;
    title: string;
    href?: string;
    pages?: MenuItem[];
    icon?: React.ElementType;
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

export async function buildMenu(sessionId: string): Promise<MenuItem[]> {
    if (!sessionId) return [];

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

    const makeItem = (title: string, href: string): MenuItem => ({
        id: uniqueId(),
        title,
        href,
        icon: iconMap[title] || IconPoint,
    });

    // Overview Group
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
        menuItems.push(makeItem("Dashboard", "/dashboard"));
    }

    if (rightsSet.has(Rights.ViewTrackboard)) {
        menuItems.push(makeItem("Trackboard", "/trackboard"));
    }

    // Management Group
    menuItems.push({
        navlabel: true,
        id: uniqueId(),
        title: "Management",
    });

    const adminPages: MenuItem[] = [];

    if (rightsSet.has(Rights.ManageZones)) {
        adminPages.push(makeItem("Zones", "/zones"));
    }

    if (
        rightsSet.has(Rights.ManageCustomers) &&
        rightsSet.has(Rights.ManageVendors)
    ) {
        adminPages.push(makeItem("Customers/Vendors", "/parties"));
    } else if (rightsSet.has(Rights.ManageCustomers)) {
        adminPages.push(makeItem("Customers", "/parties"));
    } else if (rightsSet.has(Rights.ManageVendors)) {
        adminPages.push(makeItem("Vendors", "/parties"));
    }

    if (rightsSet.has(Rights.ManageItems)) {
        adminPages.push(makeItem("Items", "/items"));
    }

    if (rightsSet.has(Rights.ManageRoles)) {
        adminPages.push(makeItem("Roles", "/roles"));
    }

    if (rightsSet.has(Rights.ManageUsers)) {
        adminPages.push(makeItem("Users (Staff)", "/users"));
    }

    if (rightsSet.has(Rights.ManageChartOfAccounts)) {
        adminPages.push(makeItem("Chart of Accounts", "/chartofaccts"));
    }

    if (adminPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Administration",
            pages: adminPages,
            icon: iconMap["Administration"] || IconPoint,
        });
    }

    // Operations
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
        if (rightsSet.has(right)) {
            operPages.push(makeItem(title, href));
        }
    }

    if (operPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Operations",
            pages: operPages,
            icon: iconMap["Operations"] || IconPoint,
        });
    }

    // Finances
    const finPages: MenuItem[] = [];

    if (rightsSet.has(Rights.AddVoucher)) {
        finPages.push(makeItem("Cash Payment Voucher", "/cpv"));
        finPages.push(makeItem("Bank Payment Voucher", "/bpv"));
        finPages.push(makeItem("Cash Receipt Voucher", "/crv"));
        finPages.push(makeItem("Bank Receipt Voucher", "/brv"));
        finPages.push(makeItem("Journal Voucher (JV)", "/jv"));
    }

    if (rightsSet.has(Rights.AddDebitNote)) {
        finPages.push(makeItem("Debit Note", "/dnv"));
    }

    if (rightsSet.has(Rights.AddCreditNote)) {
        finPages.push(makeItem("Credit Note", "/cnv"));
    }

    if (finPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Finances",
            pages: finPages,
            icon: iconMap["Finances"] || IconPoint,
        });
    }

    // Reports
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
        menuItems.push(makeItem("Reports", "/reports"));
    }

    // Communication
    if (
        rightsSet.has(Rights.SendMessage) ||
        rightsSet.has(Rights.SendWhatsAppMessage)
    ) {
        menuItems.push(makeItem("Communication", "/communication"));
    }

    // Training
    menuItems.push({
        navlabel: true,
        id: uniqueId(),
        title: "Training",
    });

    menuItems.push(makeItem("Training Videos", "/training"));

    return menuItems;
}

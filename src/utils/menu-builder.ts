import { uniqueId } from "lodash";
import { Rights } from "@/types/rights";

interface MenuItem {
    navlabel?: boolean;
    id: string;
    title: string;
    href?: string;
    pages?: MenuItem[];
}

async function hasRights(sessionId: string, rights: Rights | Rights[]) {
    try {
        const response = await fetch("api/rights/hasRights", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                sessionId,
                rightIds: rights
            }),
        });

        if (!response.ok) {
            console.log("Error checking rights")
            return false;
        }

        const result = await response.json();
        console.log(result.hasRights)
        return result.hasRights === true;
    } catch (error) {
        console.error("Error checking rights:", error);
        return false;
    }
}

async function contains(sessionId: string, rights: Rights[]) {
    try {
        const response = await fetch("api/rights/contains", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                sessionId,
                rightIds: rights
            }),
        });

        if (!response.ok) {
            console.log("Error checking rights")
            return false;
        }

        const result = await response.json();
        console.log(result.hasRights)
        return result.hasRights === true;
    } catch (error) {
        console.error("Error checking rights:", error);
        return false;
    }
}

export async function buildMenu(sessionId: string) {
    if (!sessionId) {
        return [];
    }

    const menuItems: MenuItem[] = [];

    if (await hasRights(sessionId, Rights.ViewDashboard)) {
        menuItems.push({
            navlabel: true,
            id: uniqueId(),
            title: "Dashboard"
        });
        menuItems.push({
            id: uniqueId(),
            title: "Dashboard",
            href: "/dashboard"
        });
    }

    if (await hasRights(sessionId, Rights.ViewTrackboard)) {
        menuItems.push({
            navlabel: true,
            id: uniqueId(),
            title: "Trackboard"
        });
        menuItems.push({
            id: uniqueId(),
            title: "Trackboard",
            href: "/trackboard"
        });
    }

    menuItems.push({
            navlabel: true,
            id: uniqueId(),
            title: "Pages"
    })

    const adminPages: MenuItem[] = [];

    if (await hasRights(sessionId, Rights.ManageZones)) {
        adminPages.push({
            id: uniqueId(),
            title: "Zones",
            href: "/zones"
        });
    }

    if (await hasRights(sessionId, [Rights.ManageCustomers, Rights.ManageVendors])) {
        adminPages.push({
            id: uniqueId(),
            title: "Customers/Vendors",
            href: "/parties"
        });
    }
    else if (await hasRights(sessionId, Rights.ManageCustomers)) {
        adminPages.push({
            id: uniqueId(),
            title: "Customers",
            href: "/parties"
        });
    }
    else if (await hasRights(sessionId, Rights.ManageVendors)) {
        adminPages.push({
            id: uniqueId(),
            title: "Vendors",
            href: "/parties"
        });
    }

    if (await hasRights(sessionId, Rights.ManageItems)) {
        adminPages.push({
            id: uniqueId(),
            title: "Items",
            href: "/items"
        });
    }

    if (await hasRights(sessionId, Rights.ManageRoles)) {
        adminPages.push({
            id: uniqueId(),
            title: "Roles",
            href: "/roles"
        });
    }

    if (await hasRights(sessionId, Rights.ManageUsers)) {
        adminPages.push({
            id: uniqueId(),
            title: "Users (Staff)",
            href: "/users"
        });
    }

    if (await hasRights(sessionId, Rights.ManageChartOfAccounts)) {
        adminPages.push({
            id: uniqueId(),
            title: "Chart of Accounts",
            href: "/chartofaccts"
        });
    }

    if (adminPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Administration",
            pages: adminPages
        });
    }

    const operPages: MenuItem[] = [];

    if (await hasRights(sessionId, Rights.AddSaleDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Sale",
            href: "/sale"
        });
    }

    if (await hasRights(sessionId, Rights.AddSaleOrderDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Sale Order",
            href: "/saleorder"
        });
    }

    if (await hasRights(sessionId, Rights.AddSaleQuotationDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Sale Quotation",
            href: "/salequot"
        });
    }

    if (await hasRights(sessionId, Rights.AddSaleReturn)) {
        operPages.push({
            id: uniqueId(),
            title: "Sale Return",
            href: "/saleret"
        });
    }

    if (await hasRights(sessionId, Rights.AddRecoveryDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Collection (Recovery)",
            href: "/recovery"
        });
    }

    if (await hasRights(sessionId, Rights.AddExpenseVoucher)) {
        operPages.push({
            id: uniqueId(),
            title: "Expense",
            href: "/expense"
        });
    }

    if (await hasRights(sessionId, Rights.AddPurchaseOrderDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Purchase Order",
            href: "/purorder"
        });
    }

    if (await hasRights(sessionId, Rights.AddPurchaseDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Purchase",
            href: "/purchase"
        });
    }

    if (await hasRights(sessionId, Rights.AddPurchaseReturn)) {
        operPages.push({
            id: uniqueId(),
            title: "Purchase Return",
            href: "/purret"
        });
    }

    if (await hasRights(sessionId, Rights.AddPaymentDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Payment",
            href: "/payment"
        });
    }

    if (await hasRights(sessionId, Rights.AddAdjustmentDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Adjustment",
            href: "/adjustment"
        });
    }

    if (await hasRights(sessionId, Rights.AddStockTransferDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Stock Management",
            href: "/stockman"
        });
    }

    if (await hasRights(sessionId, Rights.AddProductionDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Production",
            href: "/prod"
        });
    }

    if (await hasRights(sessionId, Rights.AddWastageDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Breakage/Wastage",
            href: "/wastage"
        });
    }

    if (await hasRights(sessionId, Rights.AddCourierBookingDocument)) {
        operPages.push({
            id: uniqueId(),
            title: "Courier Booking",
            href: "/courbook"
        });
    }

    if (operPages.length > 0) {
        menuItems.push({
            id: uniqueId(),
            title: "Operations",
            pages: operPages
        });
    }

    if (await contains(sessionId, [Rights.ViewSaleReport, Rights.ViewPurchaseReport, Rights.ViewPartyLedgerReport, Rights.ViewItemLedgerReport, Rights.ViewStockReport, Rights.ViewPartiesListReport, Rights.ViewPayablesReport, Rights.ViewReceivablesReport, Rights.ViewExpenseReport, Rights.ViewCashFlowReport, Rights.ViewGeneralLedgerReport])) {
        menuItems.push({
            id: uniqueId(),
            title: "Reports",
            href: "/reports"
        });
    }

    if (await contains(sessionId, [Rights.SendMessage, Rights.SendWhatsAppMessage])) {
        menuItems.push({
            id: uniqueId(),
            title: "Communication",
            href: "/communication"
        });
    }

    menuItems.push({
            navlabel: true,
            id: uniqueId(),
            title: "Training"
    });

    menuItems.push({
        id: uniqueId(),
        title: "Training Videos",
        href: "/training"
    });

    return menuItems;
}

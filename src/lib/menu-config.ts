import { Rights } from "@/types/rights";
import {
    IconLayoutDashboard,
    IconMap2,
    IconBulb,
    IconReportAnalytics,
    IconReceipt2,
    IconSettings,
    IconFileText,
    IconMessage,
    IconPoint,
} from "@tabler/icons-react";

export const iconMap: Record<string, React.ElementType> = {
    Dashboard: IconLayoutDashboard,
    Trackboard: IconMap2,
    Administration: IconSettings,
    Operations: IconFileText,
    Finances: IconReceipt2,
    Reports: IconReportAnalytics,
    Communication: IconMessage,
    "Training Videos": IconBulb,
};

export const menuGroups = [
    { id: "overview", title: "Overview" },
    { id: "management", title: "Management" },
    { id: "training", title: "Training" },
] as const;

export interface MenuItemConfig {
    id: string;
    title: string;
    href?: string;
    requiredRights: Rights[];
    group?: string;
    icon?: string;
    subItems?: MenuItemConfig[];
    external?: boolean;
}

export const menuConfig: MenuItemConfig[] = [
    {
        id: "dashboard",
        title: "Dashboard",
        href: "/dashboard",
        requiredRights: [Rights.ViewDashboard],
        group: "overview",
        icon: "Dashboard",
    },
    {
        id: "trackboard",
        title: "Trackboard",
        href: "/trackboard",
        requiredRights: [Rights.ViewTrackboard],
        group: "overview",
        icon: "Trackboard",
    },
    {
        id: "administration",
        title: "Administration",
        requiredRights: [
            Rights.ManageZones,
            Rights.ManageCustomers,
            Rights.ManageVendors,
            Rights.ManageItems,
            Rights.ManageRoles,
            Rights.ManageUsers,
            Rights.ManageChartOfAccounts,
        ],
        group: "management",
        icon: "Administration",
        subItems: [
            {
                id: "zones",
                title: "Zones",
                href: "/zones",
                requiredRights: [Rights.ManageZones],
            },
            {
                id: "parties",
                title: "Customers/Vendors",
                href: "/parties",
                requiredRights: [Rights.ManageCustomers, Rights.ManageVendors],
            },
            {
                id: "items",
                title: "Items",
                href: "/items",
                requiredRights: [Rights.ManageItems],
            },
            {
                id: "roles",
                title: "Roles",
                href: "/roles",
                requiredRights: [Rights.ManageRoles],
            },
            {
                id: "users",
                title: "Users (Staff)",
                href: "/users",
                requiredRights: [Rights.ManageUsers],
            },
            {
                id: "chartofaccts",
                title: "Chart of Accounts",
                href: "/chartofaccts",
                requiredRights: [Rights.ManageChartOfAccounts],
            },
        ],
    },
    {
        id: "operations",
        title: "Operations",
        requiredRights: [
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
        ],
        group: "management",
        icon: "Operations",
        subItems: [
            {
                id: "sale",
                title: "Sale",
                href: "/sale",
                requiredRights: [Rights.AddSaleDocument],
            },
            {
                id: "saleorder",
                title: "Sale Order",
                href: "/saleorder",
                requiredRights: [Rights.AddSaleOrderDocument],
            },
            {
                id: "salequot",
                title: "Sale Quotation",
                href: "/salequot",
                requiredRights: [Rights.AddSaleQuotationDocument],
            },
            {
                id: "saleret",
                title: "Sale Return",
                href: "/saleret",
                requiredRights: [Rights.AddSaleReturn],
            },
            {
                id: "recovery",
                title: "Collection (Recovery)",
                href: "/recovery",
                requiredRights: [Rights.AddRecoveryDocument],
            },
            {
                id: "expense",
                title: "Expense",
                href: "/expense",
                requiredRights: [Rights.AddExpenseVoucher],
            },
            {
                id: "purorder",
                title: "Purchase Order",
                href: "/purorder",
                requiredRights: [Rights.AddPurchaseOrderDocument],
            },
            {
                id: "purchase",
                title: "Purchase",
                href: "/purchase",
                requiredRights: [Rights.AddPurchaseDocument],
            },
            {
                id: "purret",
                title: "Purchase Return",
                href: "/purret",
                requiredRights: [Rights.AddPurchaseReturn],
            },
            {
                id: "payment",
                title: "Payment",
                href: "/payment",
                requiredRights: [Rights.AddPaymentDocument],
            },
            {
                id: "adjustment",
                title: "Adjustment",
                href: "/adjustment",
                requiredRights: [Rights.AddAdjustmentDocument],
            },
            {
                id: "stockman",
                title: "Stock Management",
                href: "/stockman",
                requiredRights: [Rights.AddStockTransferDocument],
            },
            {
                id: "prod",
                title: "Production",
                href: "/prod",
                requiredRights: [Rights.AddProductionDocument],
            },
            {
                id: "wastage",
                title: "Breakage/Wastage",
                href: "/wastage",
                requiredRights: [Rights.AddWastageDocument],
            },
            {
                id: "courbook",
                title: "Courier Booking",
                href: "/courbook",
                requiredRights: [Rights.AddCourierBookingDocument],
            },
        ],
    },
    {
        id: "finances",
        title: "Finances",
        requiredRights: [
            Rights.AddVoucher,
            Rights.AddDebitNote,
            Rights.AddCreditNote,
        ],
        group: "management",
        icon: "Finances",
        subItems: [
            {
                id: "cpv",
                title: "Cash Payment Voucher",
                href: "/cpv",
                requiredRights: [Rights.AddVoucher],
            },
            {
                id: "bpv",
                title: "Bank Payment Voucher",
                href: "/bpv",
                requiredRights: [Rights.AddVoucher],
            },
            {
                id: "crv",
                title: "Cash Receipt Voucher",
                href: "/crv",
                requiredRights: [Rights.AddVoucher],
            },
            {
                id: "brv",
                title: "Bank Receipt Voucher",
                href: "/brv",
                requiredRights: [Rights.AddVoucher],
            },
            {
                id: "jv",
                title: "Journal Voucher (JV)",
                href: "/jv",
                requiredRights: [Rights.AddVoucher],
            },
            {
                id: "dnv",
                title: "Debit Note",
                href: "/dnv",
                requiredRights: [Rights.AddDebitNote],
            },
            {
                id: "cnv",
                title: "Credit Note",
                href: "/cnv",
                requiredRights: [Rights.AddCreditNote],
            },
        ],
    },
    {
        id: "reports",
        title: "Reports",
        href: "/reports",
        requiredRights: [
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
        ],
        group: "management",
        icon: "Reports",
    },
    {
        id: "communication",
        title: "Communication",
        href: "/communication",
        requiredRights: [Rights.SendMessage, Rights.SendWhatsAppMessage],
        group: "management",
        icon: "Communication",
    },
    {
        id: "training",
        title: "Training Videos",
        href: "/training",
        requiredRights: [],
        group: "training",
        icon: "Training Videos",
    },
];

export function getIconComponent(iconName?: string): React.ElementType {
    if (!iconName) return IconPoint;
    return iconMap[iconName] || IconPoint;
}

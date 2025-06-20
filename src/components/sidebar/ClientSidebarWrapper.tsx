"use client";

import React from "react";
import { usePathname } from "next/navigation";
import { Box, List } from "@mui/material";
import NavItem from "./NavItem";
import NavGroup from "./NavGroup";
import type { MenuItem } from "@/lib/menu-builder";
import { getIconComponent } from "@/lib/menu-config";

interface ClientSidebarWrapperProps {
    menuItems: MenuItem[];
    isIconOnly?: boolean;
    toggleMobileSidebar?: (event?: React.MouseEvent<HTMLElement>) => void;
}

interface NavItemType {
    id: string;
    title: string;
    href?: string;
    icon?: React.ElementType;
    pages?: NavItemType[];
    navlabel?: boolean;
    external?: boolean;
    disabled?: boolean;
}

function convertMenuItem(item: MenuItem): NavItemType {
    return {
        ...item,
        icon: getIconComponent(item.icon),
        pages: item.pages?.map((subItem) => convertMenuItem(subItem)),
    };
}

export default function ClientSidebarWrapper({
    menuItems,
    isIconOnly = false,
    toggleMobileSidebar,
}: ClientSidebarWrapperProps) {
    const pathname = usePathname();

    const handleClick = (event?: React.MouseEvent<HTMLElement>) => {
        if (toggleMobileSidebar) {
            toggleMobileSidebar(event);
        }
    };

    if (menuItems.length === 0) {
        return <Box sx={{ px: 3, py: 2 }}>No Menu Items Available.</Box>;
    }

    return (
        <Box
            sx={{
                px: isIconOnly ? 0.5 : 3,
                overflow: "visible",
                display: "flex",
                flexDirection: "column",
                alignItems: isIconOnly ? "center" : "stretch",
                height: isIconOnly ? "100%" : "auto",
                justifyContent: isIconOnly ? "center" : "flex-start",
            }}
        >
            <List sx={{ pt: 0 }} className="sidebarNav" component="div">
                {menuItems.map((item) => {
                    if (!item || !item.title || !item.id) return null;

                    if (item.navlabel) {
                        if (isIconOnly) {
                            return null;
                        }
                        return <NavGroup title={item.title} key={item.id} />;
                    }

                    return (
                        <NavItem
                            item={convertMenuItem(item)}
                            key={item.id}
                            pathDirect={pathname}
                            onClick={handleClick}
                            hideMenu={isIconOnly}
                        />
                    );
                })}
            </List>
        </Box>
    );
}

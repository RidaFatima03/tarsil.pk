"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Box, List, CircularProgress } from "@mui/material";
import NavItem from "./NavItem";
import NavGroup from "./NavGroup";
import { buildMenu } from "@/utils/menu-builder";

interface SidebarItemsProps {
    toggleMobileSidebar?: (event?: React.MouseEvent<HTMLElement>) => void;
    sessionId?: string;
    isIconOnly?: boolean;
}

interface MenuItem {
    navlabel?: boolean;
    id: string;
    title?: string;
    href?: string;
    icon?: React.ElementType;
    pages?: MenuItem[];
}

const SidebarItems: React.FC<SidebarItemsProps> = ({
    toggleMobileSidebar,
    sessionId,
    isIconOnly = false,
}) => {
    const pathname = usePathname();
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function loadMenu() {
            if (!sessionId) {
                setMenuItems([]);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const items = await buildMenu(sessionId);

                console.log("Menu items from buildMenu:", items);

                setMenuItems(items || []);
            } catch (error) {
                console.error("Error building menu:", error);
                setMenuItems([]);
            } finally {
                setLoading(false);
            }
        }

        loadMenu();
    }, [sessionId]);

    const handleClick = (event?: React.MouseEvent<HTMLElement>) => {
        if (toggleMobileSidebar) {
            toggleMobileSidebar(event);
        }
    };

    if (loading) {
        return (
            <Box
                sx={{ px: 3, py: 2, display: "flex", justifyContent: "center" }}
            >
                <CircularProgress size={24} color="primary" />
            </Box>
        );
    }

    if (menuItems.length === 0) {
        return <Box sx={{ px: 3, py: 2 }}>No Menu Items Available.</Box>;
    }

    return (
        <Box sx={{
            px: isIconOnly ? 0.5 : 3,
            overflow: "visible",          
            display: "flex",
            flexDirection: "column",
            alignItems: isIconOnly ? "center" : "stretch",
        }}>

            <List sx={{ pt: 0 }} className="sidebarNav" component="div">
                {menuItems.map((item) => {
                    if (!item || !item.title || !item.id) return null;

                    if (item.navlabel && !isIconOnly) {
                        return <NavGroup title={item.title} key={item.id} />;
                    }

                    return (
                        <NavItem
                            item={item}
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
};

export default SidebarItems;

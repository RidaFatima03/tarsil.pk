import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Box, List, CircularProgress } from "@mui/material";
import NavItem from "./NavItem";
import NavGroup from "./NavGroup";
import { buildMenu } from "@/utils/menu-builder";

interface SidebarItemsProps {
    toggleMobileSidebar?: (event?: React.MouseEvent<HTMLElement>) => void;
    sessionId?: string;
}

interface MenuItem {
    navlabel?: boolean;
    id: string;
    title: string;
    href?: string;
    pages?: MenuItem[];
}

const SidebarItems: React.FC<SidebarItemsProps> = ({
    toggleMobileSidebar,
    sessionId,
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
                setMenuItems(items);
            } catch (error) {
                console.error("Error building menu: ", error);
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
        <Box sx={{ px: 3 }}>
            <List sx={{ pt: 0 }} className="sidebarNav" component="div">
                {menuItems.map((item) => {
                    if (item.navlabel) {
                        return (
                            <NavGroup
                                title={item.title}
                                key={item.title || `navgroup-${Math.random()}`}
                            />
                        );
                    } else {
                        return (
                            <NavItem
                                item={item}
                                key={item.id}
                                pathDirect={pathname}
                                onClick={handleClick}
                            />
                        );
                    }
                })}
            </List>
        </Box>
    );
};

export default SidebarItems;

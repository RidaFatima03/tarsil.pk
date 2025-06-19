"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import TarsilSidebar from "./sidebar/TarsilSidebar";
import type { MenuItem } from "@/lib/menu-builder";
import Header from "./Header";
import {
    useSidebarMode,
    SidebarMode,
} from "@/components/sidebar/useSidebarMode";

interface LayoutProps {
    children: React.ReactNode;
    sessionId?: string;
    menuItems: MenuItem[];
}

const sidebarWidth = 270;
const iconOnlyWidth = 70;

const Layout: React.FC<LayoutProps> = ({ children, menuItems }) => {
    const pathname = usePathname();
    const sidebarMode: SidebarMode = useSidebarMode();
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [isHomePage, setIsHomePage] = useState(false);

    useEffect(() => {
        const homePath = pathname === "/" || pathname === "/home";
        setIsHomePage(homePath);

        if (homePath) {
            setSidebarOpen(false);
            return;
        }

        if (sidebarMode === "full" || sidebarMode === "iconOnly") {
            setSidebarOpen(true);
        }
    }, [pathname, sidebarMode]);

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    const handleSidebarClose = () => {
        setSidebarOpen(false);
    };

    const effectiveSidebarMode: SidebarMode = (() => {
        if (sidebarMode === "drawerFullScreen") return "drawerFullScreen";
        if (!isSidebarOpen) return "iconOnly";
        return "full";
    })();

    const computedSidebarWidth =
        effectiveSidebarMode === "full"
            ? sidebarWidth
            : effectiveSidebarMode === "iconOnly"
            ? iconOnlyWidth
            : 0;

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            {/* Persistent sidebar for large/tablet screens */}
            {!isHomePage && sidebarMode !== "drawerFullScreen" && (
                <Box
                    sx={{
                        width: `${computedSidebarWidth}px`,
                        flexShrink: 0,
                        transition: "width 0.3s ease",
                        overflow: "hidden",
                        position: "fixed",
                        top: 0,
                        left: 0,
                        height: "100vh",
                        zIndex: 1200,
                        backgroundColor: "#fff",
                        borderRight: "1px solid #e0e0e0",
                    }}
                >
                    <TarsilSidebar
                        isSidebarOpen={isSidebarOpen}
                        onSidebarClose={handleSidebarClose}
                        menuItems={menuItems}
                        sidebarMode={effectiveSidebarMode}
                    />
                </Box>
            )}

            {/* Drawer-only sidebar for mobile */}
            {!isHomePage && sidebarMode === "drawerFullScreen" && (
                <TarsilSidebar
                    isSidebarOpen={isSidebarOpen}
                    onSidebarClose={handleSidebarClose}
                    menuItems={menuItems}
                    sidebarMode={sidebarMode}
                />
            )}

            {/* Main content */}
            <Box
                component="main"
                sx={{
                    ml:
                        !isHomePage && sidebarMode !== "drawerFullScreen"
                            ? `${computedSidebarWidth}px`
                            : "0px",
                    flexGrow: 1,
                    width: "100%",
                    transition: "margin-left 0.3s ease",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {!isHomePage && <Header onMenuClick={toggleSidebar} />}
                {children}
            </Box>
        </Box>
    );
};

export default Layout;

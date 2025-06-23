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
import { useMediaQuery, useTheme } from "@mui/material";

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
    const theme = useTheme();
    const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

    // Initialize with safe defaults for SSR
    const [isSidebarOpen, setSidebarOpen] = useState(false);
    const [userToggled, setUserToggled] = useState(false);
    const [isHomePage, setIsHomePage] = useState(() => {
        return pathname === "/" || pathname === "/home";
    });
    const [isHydrated, setIsHydrated] = useState(false);
    const [persistentSidebarMode, setPersistentSidebarMode] =
        useState<SidebarMode>("full");

    // Handle hydration
    useEffect(() => {
        setIsHydrated(true);
    }, []);

    useEffect(() => {
        if (!isHydrated || userToggled) return;

        if (sidebarMode === "drawerFullScreen") {
            setSidebarOpen(false);
            return;
        }

        if (sidebarMode === "full") {
            setSidebarOpen(true);
        }
    }, [sidebarMode, isHydrated, userToggled]);

    useEffect(() => {
        if (!isHydrated) return;

        const homePath = pathname === "/" || pathname === "/home";

        // Only update if the value actually changes
        setIsHomePage((prev) => {
            if (prev !== homePath) {
                if (homePath) {
                    setSidebarOpen(false);
                }
                return homePath;
            }
            return prev;
        });
    }, [pathname, isHydrated]);

    const toggleSidebar = () => {
        if (sidebarMode === "drawerFullScreen" || isTablet) {
            setSidebarOpen((prev) => !prev);
        } else {
            setPersistentSidebarMode((prev) =>
                prev === "full" ? "iconOnly" : "full"
            );
            setUserToggled(true);
        }
    };

    const handleSidebarClose = () => {
        setSidebarOpen(false);
    };

    const effectiveSidebarMode: SidebarMode = (() => {
        if (sidebarMode === "drawerFullScreen") return "drawerFullScreen";
        if (isTablet && sidebarMode === "iconOnly") {
            return isSidebarOpen ? "drawerTablet" : "iconOnly";
        }
        if (isTablet) {
            return isSidebarOpen ? "drawerTablet" : "iconOnly";
        }
        return persistentSidebarMode;
    })();

    const computedSidebarWidth =
        effectiveSidebarMode === "full"
            ? sidebarWidth
            : effectiveSidebarMode === "iconOnly"
            ? iconOnlyWidth
            : 0;

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            {isHydrated &&
                !isHomePage &&
                sidebarMode !== "drawerFullScreen" &&
                !isTablet && (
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

            {isHydrated && !isHomePage && isTablet && !isSidebarOpen && (
                <Box
                    sx={{
                        width: `${iconOnlyWidth}px`,
                        flexShrink: 0,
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
                        isSidebarOpen={false}
                        onSidebarClose={handleSidebarClose}
                        menuItems={menuItems}
                        sidebarMode="iconOnly"
                    />
                </Box>
            )}

            {/* Drawer-only sidebar for mobile */}
            {isHydrated &&
                !isHomePage &&
                (sidebarMode === "drawerFullScreen" ||
                    (isTablet && isSidebarOpen)) && (
                    <TarsilSidebar
                        isSidebarOpen={isSidebarOpen}
                        onSidebarClose={handleSidebarClose}
                        menuItems={menuItems}
                        sidebarMode={effectiveSidebarMode}
                    />
                )}

            {/* Main content */}
            <Box
                component="main"
                sx={{
                    ml:
                        isHydrated &&
                        !isHomePage &&
                        sidebarMode !== "drawerFullScreen" &&
                        (!isTablet || !isSidebarOpen)
                            ? `${computedSidebarWidth}px`
                            : "0px",
                    flexGrow: 1,
                    width: "100%",
                    transition: "margin-left 0.3s ease",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                {isHydrated && !isHomePage && (
                    <Header onMenuClick={toggleSidebar} />
                )}
                {children}
            </Box>
        </Box>
    );
};

export default Layout;

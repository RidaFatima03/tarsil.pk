"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import TarsilSidebar from "./sidebar/TarsilSidebar";
import Header from "./Header";

interface LayoutProps {
    children: React.ReactNode;
    sessionId?: string;
}

const sidebarWidth = 270;

const Layout: React.FC<LayoutProps> = ({ children, sessionId }) => {
    const pathname = usePathname();

    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [isHomePage, setIsHomePage] = useState(false);

    useEffect(() => {
        const homePath = pathname === "/" || pathname === "/home";
        setIsHomePage(homePath);
        if (!homePath) {
            setSidebarOpen(true);
        }
    }, [pathname]);

    const toggleSidebar = () => {
        setSidebarOpen((prev) => !prev);
    };

    const handleSidebarClose = () => {
        setSidebarOpen(false);
    };

    return (
        <Box sx={{ display: "flex", minHeight: "100vh" }}>
            {!isHomePage && (
                <Box
                    sx={{
                        width: isSidebarOpen ? `${sidebarWidth}px` : "0px",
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
                        sessionId={sessionId}
                    />
                </Box>
            )}

            <Box
                component="main"
                sx={{
                    ml:
                        !isHomePage && isSidebarOpen
                            ? `${sidebarWidth}px`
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

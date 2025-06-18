import React from "react";
import { Box, Drawer, Typography } from "@mui/material";
import SidebarItems from "./SidebarItems";
import tarsilIcon from "/public/tarsil-icon.ico";
import Image from "next/image";
import SidebarProfile from "./SidebarProfile";

interface TarsilSidebarProps {
    isSidebarOpen: boolean;
    onSidebarClose: (event?: React.MouseEvent<HTMLElement>) => void;
    sessionId?: string;
}

const TarsilSidebar = ({
    isSidebarOpen,
    onSidebarClose,
    sessionId,
}: TarsilSidebarProps) => {
    const sidebarWidth = "270px";

    const handleDrawerClose = () => {
        onSidebarClose();
    };

    return (
        <Box
            sx={{
                width: isSidebarOpen ? sidebarWidth : "0",
                flexShrink: 0,
                transition: "width 0.3s ease",
            }}
        >
            <Drawer
                anchor="left"
                open={isSidebarOpen}
                onClose={handleDrawerClose}
                variant="persistent"
                PaperProps={{
                    sx: {
                        boxSizing: "border-box",
                        width: sidebarWidth,
                        borderRight: (theme) =>
                            `1px solid ${theme.palette.divider}`,
                    },
                }}
            >
                <Box
                    sx={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        overflow: "hidden",
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            px: 2,
                            pt: 2,
                            pb: 1,
                            gap: 2,
                            backgroundColor: "white",
                        }}
                    >
                        <Image
                            src={tarsilIcon}
                            alt="Tarsil Logo"
                            width={70}
                            height={70}
                        />
                        <Typography
                            variant="h2"
                            sx={{ fontWeight: "bold", color: "primary.main" }}
                        >
                            Tarsil.pk
                        </Typography>
                    </Box>
                    <Box sx={{ flex: 1, overflow: "auto" }}>
                        <SidebarItems
                            toggleMobileSidebar={onSidebarClose}
                            sessionId={sessionId}
                        />
                    </Box>
                    <SidebarProfile />
                </Box>
            </Drawer>
        </Box>
    );
};

export default TarsilSidebar;

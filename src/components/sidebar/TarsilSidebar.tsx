import React from "react";
import { Box, Drawer, Typography, IconButton, Tooltip } from "@mui/material";
import SidebarItems from "./SidebarItems";
import tarsilIcon from "/public/tarsil-icon.ico";
import Image from "next/image";
import SidebarProfile from "./SidebarProfile";
import CloseIcon from "@mui/icons-material/Close";

export type SidebarMode = "full" | "iconOnly" | "drawerFullScreen";

interface TarsilSidebarProps {
    isSidebarOpen: boolean;
    onSidebarClose: (event?: React.MouseEvent<HTMLElement>) => void;
    sessionId?: string;
    sidebarMode: SidebarMode;
}

const TarsilSidebar = ({
    isSidebarOpen,
    onSidebarClose,
    sessionId,
    sidebarMode,
}: TarsilSidebarProps) => {
    const isIconOnly = sidebarMode === "iconOnly";
    const sidebarWidth = sidebarMode === "full" ? 270 : isIconOnly ? 70 : "100vw";

    const handleDrawerClose = () => {
        onSidebarClose();
    };

    return (
        <Drawer
            anchor="left"
            open={isSidebarOpen}
            onClose={handleDrawerClose}
            variant={sidebarMode === "drawerFullScreen" ? "temporary" : "persistent"}
            PaperProps={{
                sx: {
                    boxSizing: "border-box",
                    width: sidebarWidth,
                    overflow: "visible",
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
                    overflow: "visible",
                }}
            >
                {/* Logo Area */}
                <Box
                    sx={{
                        display: "flex",
                        alignItems: "center",
                        px: isIconOnly ? 0 : 2,
                        pt: 2,
                        pb: 1,
                        gap: isIconOnly ? 0 : 2,
                        backgroundColor: "white",
                        justifyContent: isIconOnly ? "center" : "flex-start",
                    }}
                >
                    <Image
                        src={tarsilIcon}
                        alt="Tarsil Logo"
                        width={isIconOnly ? 36 : 70}
                        height={isIconOnly ? 36 : 70}
                        style={{ borderRadius: "8px" }}
                    />
                    {!isIconOnly && (
                        <Typography
                            variant="h2"
                            sx={{
                                fontWeight: "bold",
                                color: "primary.main",
                                fontSize: "1.5rem",
                            }}
                        >
                            Tarsil.pk
                        </Typography>
                    )}
                </Box>

                {/* Close button for mobile */}
                {sidebarMode === "drawerFullScreen" && (
                    <Box
                        sx={{
                            position: "absolute",
                            top: 8,
                            right: 8,
                            zIndex: 1301,
                        }}
                    >
                        <Tooltip title="Close Sidebar" placement="bottom" arrow>
                            <IconButton onClick={handleDrawerClose} size="small">
                                <CloseIcon />
                            </IconButton>
                        </Tooltip>
                    </Box>
                )}

                {/* Sidebar Menu */}
                <Box sx={{ flex: 1, overflow: "visible" }}>
                    <SidebarItems
                        toggleMobileSidebar={onSidebarClose}
                        sessionId={sessionId}
                        isIconOnly={isIconOnly}
                    />
                </Box>

                {/* Footer/Profile */}
                <SidebarProfile isIconOnly={isIconOnly} />
            </Box>
        </Drawer>
    );
};

export default TarsilSidebar;

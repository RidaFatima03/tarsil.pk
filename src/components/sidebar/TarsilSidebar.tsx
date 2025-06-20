import React from "react";
import { Box, Drawer, Typography, IconButton, Tooltip } from "@mui/material";
import ClientSidebarWrapper from "./ClientSidebarWrapper";
import tarsilIcon from "/public/tarsil-icon.ico";
import Image from "next/image";
import SidebarProfile from "./SidebarProfile";
import CloseIcon from "@mui/icons-material/Close";
import type { MenuItem } from "@/lib/menu-builder";

export type SidebarMode =
    | "full"
    | "iconOnly"
    | "drawerFullScreen"
    | "drawerTablet";

interface TarsilSidebarProps {
    isSidebarOpen: boolean;
    onSidebarClose: (event?: React.MouseEvent<HTMLElement>) => void;
    menuItems: MenuItem[];
    sidebarMode: SidebarMode;
}

const TarsilSidebar = ({
    isSidebarOpen,
    onSidebarClose,
    menuItems,
    sidebarMode,
}: TarsilSidebarProps) => {
    const isIconOnly = sidebarMode === "iconOnly";
    const sidebarWidth =
        sidebarMode === "full"
            ? 270
            : sidebarMode === "drawerTablet"
              ? 270 // Add this line
              : isIconOnly
                ? 70
                : "100vw";

    const handleDrawerClose = () => {
        onSidebarClose();
    };

    const sidebarContent = (
        <Box
            sx={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                overflow: "hidden",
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
                    flexShrink: 0,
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
            <Box
                sx={{
                    flex: 1,
                    overflow: "auto",
                    display: isIconOnly ? "flex" : "block",
                    alignItems: isIconOnly ? "center" : "stretch",
                    justifyContent: isIconOnly ? "center" : "flex-start",
                }}
            >
                <ClientSidebarWrapper
                    menuItems={menuItems}
                    toggleMobileSidebar={onSidebarClose}
                    isIconOnly={isIconOnly}
                />
            </Box>

            {/* Footer/Profile */}
            <Box sx={{ flexShrink: 0 }}>
                <SidebarProfile isIconOnly={isIconOnly} />
            </Box>
        </Box>
    );

    return (
        <>
            {sidebarMode === "drawerFullScreen" ||
            sidebarMode === "drawerTablet" ? (
                <Drawer
                    anchor="left"
                    open={isSidebarOpen}
                    onClose={handleDrawerClose}
                    variant="temporary"
                    PaperProps={{
                        sx: {
                            boxSizing: "border-box",
                            width: sidebarWidth,
                            overflow: "hidden",
                            borderRight: (theme) =>
                                `1px solid ${theme.palette.divider}`,
                        },
                    }}
                >
                    {sidebarContent}
                </Drawer>
            ) : (
                // For persistent sidebar (full and iconOnly modes)
                sidebarContent
            )}
        </>
    );
};

export default TarsilSidebar;

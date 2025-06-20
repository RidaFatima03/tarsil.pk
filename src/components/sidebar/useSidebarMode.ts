import { useMediaQuery, useTheme } from "@mui/material";

export type SidebarMode =
    | "full"
    | "iconOnly"
    | "drawerFullScreen"
    | "drawerTablet";

export const useSidebarMode = (): SidebarMode => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));

    if (isMobile) return "drawerFullScreen";
    if (isTablet) return "iconOnly";
    return "full";
};

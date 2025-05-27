import React from 'react';
import { Box, Drawer, Typography } from "@mui/material";
import SidebarItems from "./SidebarItems";

interface TarsilSidebarProps {
  isSidebarOpen: boolean;
  onSidebarClose: (event?: React.MouseEvent<HTMLElement>) => void;
  sessionId?: string;
}

const TarsilSidebar = ({ isSidebarOpen, onSidebarClose, sessionId }: TarsilSidebarProps) => {
  const sidebarWidth = "270px";

  const handleDrawerClose = () => {
    onSidebarClose();
  };

  return (
    <Box sx={{ width: isSidebarOpen ? sidebarWidth : "0", flexShrink: 0, transition: "width 0.3s ease" }}>
      <Drawer
        anchor="left"
        open={isSidebarOpen}
        onClose={handleDrawerClose}
        variant="persistent"
        PaperProps={{
          sx: {
            boxSizing: "border-box",
            width: sidebarWidth,
            borderRight: (theme) => `1px solid ${theme.palette.divider}`,
          },
        }}
      >
        <Box sx={{ 
          height: "100%", 
          display: "flex", 
          flexDirection: "column",
          overflow: "hidden" 
        }}>
          <Box 
            sx={{
              display: "flex",
              alignItems: "center",
              p: 2,
              background: (theme) => 
                `linear-gradient(to right, ${theme.palette.primary.main}, ${theme.palette.info.main})`,
              color: "white",
            }}
          >
            <Typography variant="h5" sx={{ fontWeight: "bold" }}>
              Tarsil.pk
            </Typography>
          </Box>
          <Box sx={{ flex: 1, overflow: "auto" }}>
            <SidebarItems 
              toggleMobileSidebar={onSidebarClose}
              sessionId={sessionId}
            />
          </Box>
        </Box>
      </Drawer>
    </Box>
  );
};

export default TarsilSidebar;
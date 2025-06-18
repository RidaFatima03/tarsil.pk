"use client";

import React from "react";
import { Typography, Box } from "@mui/material";

const AccessDeniedPage = () => {
    return (
        <Box
            display="flex"
            flexDirection="column"
            justifyContent="center"
            alignItems="center"
            height="100vh"
            textAlign="center"
        >
            <Typography variant="h3" color="error" gutterBottom>
                Access Denied
            </Typography>
            <Typography variant="body1" gutterBottom>
                You do not have permission to view this page.
            </Typography>
        </Box>
    );
};

export default AccessDeniedPage;

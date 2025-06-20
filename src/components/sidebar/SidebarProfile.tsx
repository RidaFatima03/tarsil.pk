"use client";

import React, { useEffect, useState } from "react";
import { Box, Button, Avatar, IconButton, Tooltip } from "@mui/material";
import apiService from "@/lib/api-service";
import { IconLogout } from "@tabler/icons-react";

interface UserResponse {
    name?: string;
    companyName?: string;
    businessName?: string;
}

interface SidebarProfileProps {
    isIconOnly?: boolean;
}

const SidebarProfile = ({ isIconOnly = false }: SidebarProfileProps) => {
    const [profileData, setProfileData] = useState({
        name: "",
        businessName: "",
    });
    const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);

    useEffect(() => {
        if (!profileImageUrl) return;
        return () => {
            URL.revokeObjectURL(profileImageUrl);
        };
    }, [profileImageUrl]);

    useEffect(() => {
        const fetchProfileData = async () => {
            try {
                const userRes = await apiService.get<
                    UserResponse | { data: UserResponse }
                >("/person/get");
                const user: UserResponse =
                    "data" in userRes ? userRes.data : userRes;
                const name = user?.name || "[Unknown Name]";
                const businessName =
                    user?.companyName ||
                    user?.businessName ||
                    "[Unknown Business]";
                setProfileData({ name, businessName });
            } catch (error) {
                console.error("Failed to fetch profile data:", error);
            }
        };

        const fetchProfileImage = async () => {
            const cachedImageUrl = sessionStorage.getItem("profileImageUrl");
            if (cachedImageUrl) {
                setProfileImageUrl(cachedImageUrl);
                return;
            }

            try {
                const imageBlob = await apiService.getBlob(
                    "/person/getimage/true"
                );
                const imageUrl = URL.createObjectURL(imageBlob);
                setProfileImageUrl(imageUrl);

                sessionStorage.setItem("profileImageUrl", imageUrl);
            } catch (error) {
                console.error("Failed to fetch profile image:", error);
                setProfileImageUrl(null);
            }
        };

        fetchProfileData();
        fetchProfileImage();
    }, []);

    const handleLogout = async () => {
        try {
            const res = await fetch("/api/person/logout", {
                method: "POST",
            });

            const result = await res.json();
            if (!res.ok || !result.success) {
                console.error("Logout failed:", result.message);
                return;
            }

            sessionStorage.removeItem("profileImageUrl");

            if (profileImageUrl) {
                URL.revokeObjectURL(profileImageUrl);
            }

            window.location.href = "/";
        } catch (error) {
            console.error("Logout error:", error);
        }
    };

    if (isIconOnly) {
        return (
            <Box
                sx={{
                    width: "100%",
                    py: 2,
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                }}
            >
                <Tooltip title="Logout" placement="right" arrow>
                    <IconButton
                        onClick={handleLogout}
                        color="error"
                        size="large"
                    >
                        <IconLogout size={24} />
                    </IconButton>
                </Tooltip>
            </Box>
        );
    }

    return (
        <Box
            sx={{
                backgroundColor: "#e3f2fd",
                borderRadius: "12px",
                px: 2,
                py: 2,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 1.5,
                m: 2,
            }}
        >
            <Box
                sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1.5,
                    width: "100%",
                }}
            >
                <Avatar
                    alt={profileData.name}
                    src={profileImageUrl || undefined}
                    sx={{
                        width: 40,
                        height: 40,
                        backgroundColor: "#ccc",
                        fontWeight: 600,
                    }}
                >
                    {!profileImageUrl &&
                        (profileData.name?.[0]?.toUpperCase() || "U")}
                </Avatar>

                <Box>
                    <Box
                        sx={{
                            fontWeight: 600,
                            fontSize: "1rem",
                            color: "black",
                            lineHeight: 1.2,
                        }}
                    >
                        {profileData.name}
                    </Box>
                    <Box
                        sx={{
                            fontWeight: 400,
                            fontSize: "0.85rem",
                            color: "rgba(0, 0, 0, 0.6)",
                            mt: 0.5,
                        }}
                    >
                        {profileData.businessName}
                    </Box>
                </Box>
            </Box>

            <Button
                variant="contained"
                color="error"
                fullWidth
                onClick={handleLogout}
                sx={{
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: "20px",
                    py: 1,
                }}
            >
                Logout
            </Button>
        </Box>
    );
};

export default SidebarProfile;

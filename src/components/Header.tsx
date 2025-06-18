"use client";

import React, { useEffect, useState } from "react";
import { Box, IconButton, Avatar } from "@mui/material";
import {
    IconMenu2,
    IconLayoutDashboard,
    IconShoppingCart,
    IconTag,
} from "@tabler/icons-react";
import apiService from "@/lib/api-service";

interface HeaderProps {
    onMenuClick: () => void;
}

interface UserResponse {
    name?: string;
    companyName?: string;
    businessName?: string;
}

type MaybeWrapped<T> = T | { data: T };

const Header = ({ onMenuClick }: HeaderProps) => {
    const [profileImageUrl, setProfileImageUrl] = useState<string | null>(null);
    const [userInitial, setUserInitial] = useState<string>("U");
    const [imageLoading, setImageLoading] = useState(true);

    useEffect(() => {
        if (!profileImageUrl) return;

        return () => {
            URL.revokeObjectURL(profileImageUrl);
        };
    }, [profileImageUrl]);

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const userRes =
                    await apiService.get<MaybeWrapped<UserResponse>>(
                        "/person/get",
                    );
                const user: UserResponse =
                    "data" in userRes ? userRes.data : userRes;

                const name = user?.name || "";
                if (name) {
                    setUserInitial(name[0].toUpperCase());
                }
            } catch (error) {
                console.error("Failed to fetch user name:", error);
            }
        };

        const fetchImage = async () => {
            try {
                setImageLoading(true);
                const imageBlob = await apiService.getBlob(
                    "/person/getimage/true",
                );
                const imageUrl = URL.createObjectURL(imageBlob);
                setProfileImageUrl(imageUrl);
            } catch (error) {
                console.error("Failed to fetch profile image:", error);
                setProfileImageUrl(null);
            } finally {
                setImageLoading(false);
            }
        };

        fetchProfile();
        fetchImage();
    }, []);

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 2,
                py: 1,
                backgroundColor: "#fff",
                borderBottom: "1px solid #e0e0e0",
                boxShadow: "0 1px 2px rgba(0,0,0,0.05)",
                height: "60px",
                position: "sticky",
                top: 0,
                zIndex: 1100,
            }}
        >
            {/* Left: Hamburger Icon */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <IconButton onClick={onMenuClick}>
                    <IconMenu2 size={24} />
                </IconButton>
            </Box>

            {/* Right: Icons + User Avatar */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                <IconButton>
                    <IconLayoutDashboard size={24} />
                </IconButton>
                <IconButton>
                    <IconShoppingCart size={24} />
                </IconButton>
                <IconButton>
                    <IconTag size={24} />
                </IconButton>
                <Avatar
                    src={
                        !imageLoading && profileImageUrl
                            ? profileImageUrl
                            : undefined
                    }
                    sx={{ bgcolor: "#ccc" }}
                >
                    {(!profileImageUrl || imageLoading) && userInitial}
                </Avatar>
            </Box>
        </Box>
    );
};

export default Header;

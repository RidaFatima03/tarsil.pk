"use client";

import React, { useEffect, useState } from "react";
import DashboardCard from "./DashboardCard";
import { CircularProgress, Box, Typography } from "@mui/material";
import apiService from "@/lib/api-service";

interface ApiResponse {
    status: string;
    statusCode: number;
    data: number;
    message?: string;
}

const ReceivableAmount = () => {
    const [receivableAmount, setReceivableAmount] = useState<number>(0);
    const [loading, setLoading] = useState(true);

    const fetchReceivableAmount = async () => {
        setLoading(true);
        try {
            console.log("Fetching receivable amount");

            const response = await apiService.get<ApiResponse>(
                "/stats/getreceivableamount",
                {},
            );

            console.log("API Response:", response);

            if (response.status !== "Success") {
                throw new Error(
                    response.message || "Failed to fetch receivable amount",
                );
            }

            console.log("Receivable amount received:", response.data);
            setReceivableAmount(response.data || 0);
        } catch (error) {
            console.error("Error fetching receivable amount:", error);
            setReceivableAmount(0);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReceivableAmount();
    }, []);

    const formatAmount = (value: number) => {
        return value.toLocaleString("en-us", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    return (
        <DashboardCard title="Receivable Amount">
            {loading ? (
                <Box
                    sx={{
                        height: "100%",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                    }}
                >
                    <CircularProgress />
                </Box>
            ) : (
                <Box
                    sx={{
                        height: "100%",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                        textAlign: "center",
                    }}
                >
                    <Typography
                        variant="h3"
                        sx={{
                            fontWeight: "bold",
                            color: "primary.main",
                            fontSize: { xs: "2rem", sm: "2.5rem", md: "3rem" },
                        }}
                    >
                        {formatAmount(receivableAmount)}/-
                    </Typography>
                </Box>
            )}
        </DashboardCard>
    );
};

export default ReceivableAmount;

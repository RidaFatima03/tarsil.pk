"use client";

import React, { useEffect, useState } from "react";
import DashboardCard from "./DashboardCard";
import {
    CircularProgress,
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    TextField,
} from "@mui/material";
import dayjs from "dayjs";
import apiService from "@/lib/api-service";

interface UserStats {
    userId: number;
    userName: string;
    visits: number;
    verifiedVisits: number;
    totalSale: number;
    cashSale: number;
    totalCash: number;
    creditSale: number;
    cashRecovered: number;
    nonDisposableSold: number;
    nonDisposableReceived: number;
}

interface ComparativeStatsData {
    visits: number;
    verifiedVisits: number;
    totalSale: number;
    cashSale: number;
    totalCash: number;
    creditSale: number;
    cashRecovered: number;
    nonDisposableSold: number;
    nonDisposableReceived: number;
    deltaVisits: number;
    deltaVerifiedVisits: number;
    deltaTotalSale: number;
    deltaCashSale: number;
    deltaTotalCash: number;
    deltaCreditSale: number;
    deltaCashRecovered: number;
    deltaNonDisposableSold: number;
    deltaNonDisposableReceived: number;
    statsDetail: UserStats[];
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: ComparativeStatsData;
    message?: string;
}

const DayPerformance = () => {
    const [statsData, setStatsData] = useState<ComparativeStatsData | null>(
        null,
    );
    const [loading, setLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState<string>(
        dayjs().format("YYYY-MM-DD"),
    );

    const fetchComparativeStats = async (date: string) => {
        setLoading(true);
        try {
            console.log(`Fetching comparative stats for ${date}`);

            const response = await apiService.get<ApiResponse>(
                `/stats/getusercomparativestats/${date}`,
                {},
            );

            console.log("API Response:", response);

            if (response.status !== "Success") {
                throw new Error(
                    response.message || "Failed to fetch comparative stats",
                );
            }

            console.log("Stats data received:", response.data);
            setStatsData(response.data);
        } catch (error) {
            console.error("Error fetching comparative stats:", error);
            setStatsData(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchComparativeStats(selectedDate);
    }, [selectedDate]);

    const handleDateChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        setSelectedDate(event.target.value);
    };

    const formatCurrency = (value: number) => {
        return value.toLocaleString("en-us", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    return (
        <DashboardCard
            title="Day Performance"
            action={
                <TextField
                    type="date"
                    value={selectedDate}
                    onChange={handleDateChange}
                    size="small"
                    sx={{ minWidth: 150 }}
                />
            }
        >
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
            ) : statsData ? (
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                    }}
                >
                    <TableContainer
                        component={Paper}
                        sx={{ flexGrow: 1, overflow: "auto", mb: 1 }}
                    >
                        <Table stickyHeader>
                            <TableHead>
                                <TableRow>
                                    <TableCell>Name</TableCell>
                                    <TableCell align="right">Visits</TableCell>
                                    <TableCell align="right">
                                        Verified Visits
                                    </TableCell>
                                    <TableCell align="right">
                                        Total Sale
                                    </TableCell>
                                    <TableCell align="right">
                                        Cash Sale
                                    </TableCell>
                                    <TableCell align="right">
                                        Total Cash
                                    </TableCell>
                                    <TableCell align="right">
                                        Credit Sale
                                    </TableCell>
                                    <TableCell align="right">
                                        Cash Recovered
                                    </TableCell>
                                    <TableCell align="right">
                                        Refill Sold
                                    </TableCell>
                                    <TableCell align="right">
                                        Empty Received
                                    </TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {statsData.statsDetail &&
                                statsData.statsDetail.length > 0 ? (
                                    statsData.statsDetail.map((user) => (
                                        <TableRow key={user.userId}>
                                            <TableCell>
                                                {user.userName}
                                            </TableCell>
                                            <TableCell align="right">
                                                {user.visits}
                                            </TableCell>
                                            <TableCell align="right">
                                                {user.verifiedVisits}
                                            </TableCell>
                                            <TableCell align="right">
                                                {formatCurrency(user.totalSale)}
                                            </TableCell>
                                            <TableCell align="right">
                                                {formatCurrency(user.cashSale)}
                                            </TableCell>
                                            <TableCell align="right">
                                                {formatCurrency(user.totalCash)}
                                            </TableCell>
                                            <TableCell align="right">
                                                {formatCurrency(
                                                    user.creditSale,
                                                )}
                                            </TableCell>
                                            <TableCell align="right">
                                                {formatCurrency(
                                                    user.cashRecovered,
                                                )}
                                            </TableCell>
                                            <TableCell align="right">
                                                {user.nonDisposableSold}
                                            </TableCell>
                                            <TableCell align="right">
                                                {user.nonDisposableReceived}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                ) : (
                                    <TableRow>
                                        <TableCell
                                            colSpan={10}
                                            align="center"
                                            sx={{ py: 4 }}
                                        >
                                            No data available in table
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                    <TableContainer component={Paper} sx={{ flexShrink: 0 }}>
                        <Table>
                            <TableBody>
                                <TableRow
                                    sx={{
                                        backgroundColor: "#f5f5f5",
                                        "& .MuiTableCell-root": {
                                            fontWeight: "bold",
                                            borderTop: "2px solid #ddd",
                                        },
                                    }}
                                >
                                    <TableCell
                                        sx={{
                                            fontWeight: "bold",
                                            fontSize: "1.1rem",
                                        }}
                                    >
                                        Total
                                    </TableCell>
                                    <TableCell align="right">
                                        {statsData.visits}
                                    </TableCell>
                                    <TableCell align="right">
                                        {statsData.verifiedVisits}
                                    </TableCell>
                                    <TableCell align="right">
                                        {formatCurrency(statsData.totalSale)}
                                    </TableCell>
                                    <TableCell align="right">
                                        {formatCurrency(statsData.cashSale)}
                                    </TableCell>
                                    <TableCell align="right">
                                        {formatCurrency(statsData.totalCash)}
                                    </TableCell>
                                    <TableCell align="right">
                                        {formatCurrency(statsData.creditSale)}
                                    </TableCell>
                                    <TableCell align="right">
                                        {formatCurrency(
                                            statsData.cashRecovered,
                                        )}
                                    </TableCell>
                                    <TableCell align="right">
                                        {statsData.nonDisposableSold}
                                    </TableCell>
                                    <TableCell align="right">
                                        {statsData.nonDisposableReceived}
                                    </TableCell>
                                </TableRow>
                            </TableBody>
                        </Table>
                    </TableContainer>
                </Box>
            ) : (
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
            )}
        </DashboardCard>
    );
};

export default DayPerformance;

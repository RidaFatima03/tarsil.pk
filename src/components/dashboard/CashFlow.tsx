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
    Stack,
} from "@mui/material";
import dayjs from "dayjs";
import apiService from "@/lib/api-service";

interface CashFlowData {
    acctId: number;
    acctDescription: string;
    openingBalance: number;
    cr: number;
    dr: number;
    closingBalance: number;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: CashFlowData[];
    message?: string;
}

const CashFlow = () => {
    const [cashFlowData, setCashFlowData] = useState<CashFlowData[]>([]);
    const [loading, setLoading] = useState(true);
    const [startDate, setStartDate] = useState<string>(
        dayjs().subtract(30, "day").format("YYYY-MM-DD"),
    );
    const [endDate, setEndDate] = useState<string>(
        dayjs().format("YYYY-MM-DD"),
    );

    const fetchCashFlowData = async (start: string, end: string) => {
        setLoading(true);
        try {
            console.log(`Fetching cash flow data from ${start} to ${end}`);

            const response = await apiService.get<ApiResponse>(
                "/stats/getcashandbankbalances",
                {
                    startDate: start,
                    endDate: end,
                },
            );

            console.log("API Response:", response);

            if (response.status !== "Success") {
                throw new Error(
                    response.message || "Failed to fetch cash flow data",
                );
            }

            console.log("Cash flow data received:", response.data);
            setCashFlowData(response.data || []);
        } catch (error) {
            console.error("Error fetching cash flow data:", error);
            setCashFlowData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCashFlowData(startDate, endDate);
    }, [startDate, endDate]);

    const handleStartDateChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setStartDate(event.target.value);
    };

    const handleEndDateChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setEndDate(event.target.value);
    };

    const formatCurrency = (value: number) => {
        return value.toLocaleString("en-us", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    return (
        <DashboardCard
            title="Cash Flow"
            action={
                <Stack direction="row" spacing={2}>
                    <TextField
                        label="Start Date"
                        type="date"
                        value={startDate}
                        onChange={handleStartDateChange}
                        size="small"
                        sx={{
                            minWidth: 150,
                            "& label": {
                                color: "black",
                            },
                        }}
                        InputLabelProps={{
                            shrink: true,
                        }}
                    />
                    <TextField
                        label="End Date"
                        type="date"
                        value={endDate}
                        onChange={handleEndDateChange}
                        size="small"
                        sx={{
                            minWidth: 150,
                            "& label": {
                                color: "black",
                            },
                        }}
                        InputLabelProps={{
                            shrink: true,
                        }}
                    />
                </Stack>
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
            ) : (
                <TableContainer
                    component={Paper}
                    sx={{ height: "100%", overflow: "auto" }}
                >
                    <Table stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell>Account</TableCell>
                                <TableCell align="right">Opening</TableCell>
                                <TableCell align="right">In</TableCell>
                                <TableCell align="right">Out</TableCell>
                                <TableCell align="right">Closing</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {cashFlowData && cashFlowData.length > 0 ? (
                                cashFlowData.map((account) => (
                                    <TableRow key={account.acctId}>
                                        <TableCell>
                                            {account.acctDescription}
                                        </TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(
                                                account.openingBalance,
                                            )}
                                        </TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(account.dr)}
                                        </TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(account.cr)}
                                        </TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(
                                                account.closingBalance,
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={5}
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
            )}
        </DashboardCard>
    );
};

export default CashFlow;

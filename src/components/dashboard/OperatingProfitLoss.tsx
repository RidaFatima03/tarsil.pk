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

interface IncomeExpenseData {
    month: string;
    income: number;
    expense: number;
    difference: number;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: IncomeExpenseData[];
    message?: string;
}

const OperatingProfitLoss = () => {
    const [incomeExpenseData, setIncomeExpenseData] = useState<
        IncomeExpenseData[]
    >([]);
    const [loading, setLoading] = useState(true);
    const [startMonth, setStartMonth] = useState<string>(
        dayjs().subtract(6, "month").format("YYYY-MM"),
    );
    const [endMonth, setEndMonth] = useState<string>(dayjs().format("YYYY-MM"));

    const fetchIncomeExpenseData = async (start: string, end: string) => {
        setLoading(true);
        try {
            const startDate = dayjs(start)
                .startOf("month")
                .format("YYYY-MM-DD");
            const endDate = dayjs(end).endOf("month").format("YYYY-MM-DD");

            console.log(
                `Fetching income/expense data from ${startDate} to ${endDate}`,
            );

            const response = await apiService.get<ApiResponse>(
                "/stats/getincomeexpensemonthwise",
                {
                    startDate: startDate,
                    endDate: endDate,
                },
            );

            console.log("API Response:", response);

            if (response.status !== "Success") {
                throw new Error(
                    response.message || "Failed to fetch income/expense data",
                );
            }

            console.log("Income/expense data received:", response.data);
            setIncomeExpenseData(response.data || []);
        } catch (error) {
            console.error("Error fetching income/expense data:", error);
            setIncomeExpenseData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchIncomeExpenseData(startMonth, endMonth);
    }, [startMonth, endMonth]);

    const handleStartMonthChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setStartMonth(event.target.value);
    };

    const handleEndMonthChange = (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        setEndMonth(event.target.value);
    };

    const formatCurrency = (value: number) => {
        return value.toLocaleString("en-us", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        });
    };

    const getProfitLossColor = (value: number) => {
        if (value > 0) return "green";
        if (value < 0) return "red";
        return "inherit";
    };

    return (
        <DashboardCard
            title="Operating Profit/Loss"
            action={
                <Stack direction="row" spacing={2}>
                    <TextField
                        label="Start Month"
                        type="month"
                        value={startMonth}
                        onChange={handleStartMonthChange}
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
                        label="End Month"
                        type="month"
                        value={endMonth}
                        onChange={handleEndMonthChange}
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
                                <TableCell>Month</TableCell>
                                <TableCell align="right">Income</TableCell>
                                <TableCell align="right">Expense</TableCell>
                                <TableCell align="right">Profit/Loss</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {incomeExpenseData &&
                            incomeExpenseData.length > 0 ? (
                                incomeExpenseData.map((item, index) => (
                                    <TableRow key={index}>
                                        <TableCell>{item.month}</TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(item.income)}
                                        </TableCell>
                                        <TableCell align="right">
                                            {formatCurrency(item.expense)}
                                        </TableCell>
                                        <TableCell
                                            align="right"
                                            sx={{
                                                color: getProfitLossColor(
                                                    item.difference,
                                                ),
                                                fontWeight: "bold",
                                            }}
                                        >
                                            {formatCurrency(item.difference)}
                                        </TableCell>
                                    </TableRow>
                                ))
                            ) : (
                                <TableRow>
                                    <TableCell
                                        colSpan={4}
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

export default OperatingProfitLoss;

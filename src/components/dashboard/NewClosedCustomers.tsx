"use client";

import React, { useEffect, useState } from "react";
import DashboardCard from "./DashboardCard";
import dynamic from "next/dynamic";
import { CircularProgress, Box, TextField, Stack } from "@mui/material";
import dayjs from "dayjs";
import apiService from "@/lib/api-service";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface CustomerData {
    personCount: number;
    status: boolean;
    monthYear: string;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: CustomerData[];
    message?: string;
}

const NewClosedCustomers = () => {
    const [customerData, setCustomerData] = useState<CustomerData[]>([]);
    const [loading, setLoading] = useState(true);
    const [startMonth, setStartMonth] = useState<string>(
        dayjs().subtract(6, "month").format("YYYY-MM"),
    );
    const [endMonth, setEndMonth] = useState<string>(dayjs().format("YYYY-MM"));

    const fetchCustomerData = async (start: string, end: string) => {
        setLoading(true);
        try {
            const startDate = dayjs(start)
                .startOf("month")
                .format("YYYY-MM-DD");
            const endDate = dayjs(end).endOf("month").format("YYYY-MM-DD");

            console.log(
                `Fetching customer data from ${startDate} to ${endDate}`,
            );

            const response = await apiService.get<ApiResponse>(
                "/stats/getnewandclosedcustomersmonthwise",
                {
                    startDate: startDate,
                    endDate: endDate,
                },
            );

            console.log("API Response:", response);

            if (response.status !== "Success") {
                throw new Error(
                    response.message || "Failed to fetch customer data",
                );
            }

            console.log("Customer data received:", response.data);
            setCustomerData(response.data || []);
        } catch (error) {
            console.error("Error fetching customer data:", error);
            setCustomerData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCustomerData(startMonth, endMonth);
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

    // Process data for chart
    const processChartData = () => {
        if (!customerData || customerData.length === 0)
            return { categories: [], series: [] };

        // Get unique months and sort them chronologically
        const months = [
            ...new Set(customerData.map((item) => item.monthYear)),
        ].sort((a, b) => {
            // Convert "MMM-YY" format to date for proper sorting
            const dateA = dayjs(a, "MMM-YY");
            const dateB = dayjs(b, "MMM-YY");
            return dateA.isBefore(dateB) ? -1 : 1;
        });

        // Create series data for new and closed customers
        const newCustomersData = months.map((month) => {
            const item = customerData.find(
                (d) => d.monthYear === month && d.status === true,
            );
            return item ? item.personCount : 0;
        });

        const closedCustomersData = months.map((month) => {
            const item = customerData.find(
                (d) => d.monthYear === month && d.status === false,
            );
            return item ? item.personCount : 0;
        });

        const series = [
            {
                name: "New Customers",
                data: newCustomersData,
                color: "#4CAF50", // Green for new customers
            },
            {
                name: "Closed Customers",
                data: closedCustomersData,
                color: "#F44336", // Red for closed customers
            },
        ];

        return { categories: months, series };
    };

    const chartData = processChartData();

    const chartOptions: ApexCharts.ApexOptions = {
        chart: {
            type: "bar",
            height: "100%",
            toolbar: {
                show: false,
            },
        },
        plotOptions: {
            bar: {
                horizontal: false,
                columnWidth: "70%",
            },
        },
        dataLabels: {
            enabled: false,
        },
        stroke: {
            show: true,
            width: 2,
            colors: ["transparent"],
        },
        xaxis: {
            categories: chartData.categories,
            labels: {
                style: {
                    fontSize: "12px",
                },
            },
        },
        yaxis: {
            title: {
                text: "Number of Customers",
            },
            labels: {
                formatter: (val: number) => Math.round(val).toString(),
            },
        },
        fill: {
            opacity: 1,
        },
        tooltip: {
            y: {
                formatter: (val: number) => `${val} customers`,
            },
        },
        legend: {
            position: "top",
            horizontalAlign: "center",
        },
        colors: ["#4CAF50", "#F44336"],
    };

    return (
        <DashboardCard
            title="New/Closed Customers"
            action={
                <Stack direction="row" spacing={1}>
                    <TextField
                        label="Start"
                        type="month"
                        value={startMonth}
                        onChange={handleStartMonthChange}
                        size="small"
                        sx={{
                            minWidth: 120,
                            "& label": {
                                color: "black",
                            },
                        }}
                        InputLabelProps={{
                            shrink: true,
                        }}
                    />
                    <TextField
                        label="End"
                        type="month"
                        value={endMonth}
                        onChange={handleEndMonthChange}
                        size="small"
                        sx={{
                            minWidth: 120,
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
                <Box
                    sx={{
                        display: "flex",
                        flexDirection: "column",
                        flexGrow: 1,
                        height: "100%",
                        width: "100%",
                    }}
                >
                    {chartData.series.length > 0 ? (
                        <Chart
                            options={chartOptions}
                            series={chartData.series}
                            type="bar"
                            height="100%"
                            width="100%"
                        />
                    ) : (
                        <Box
                            sx={{
                                height: "100%",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                            }}
                        >
                            No data available
                        </Box>
                    )}
                </Box>
            )}
        </DashboardCard>
    );
};

export default NewClosedCustomers;

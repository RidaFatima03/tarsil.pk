"use client";

import React, { useEffect, useState } from "react";
import DashboardCard from "./DashboardCard";
import dynamic from "next/dynamic";
import { CircularProgress, Box, TextField, Stack } from "@mui/material";
import dayjs from "dayjs";
import apiService from "@/lib/api-service";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface SalesData {
    month: string;
    monthYear: string;
    category: string;
    sale: string;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: SalesData[];
    message?: string;
}

const MonthlySalesCategory = () => {
    const [salesData, setSalesData] = useState<SalesData[]>([]);
    const [loading, setLoading] = useState(true);
    const [startMonth, setStartMonth] = useState<string>(
        dayjs().subtract(6, "month").format("YYYY-MM"),
    );
    const [endMonth, setEndMonth] = useState<string>(dayjs().format("YYYY-MM"));

    const fetchSalesData = async (start: string, end: string) => {
        setLoading(true);
        try {
            const startDate = dayjs(start)
                .startOf("month")
                .format("YYYY-MM-DD");
            const endDate = dayjs(end).endOf("month").format("YYYY-MM-DD");

            console.log(
                `Fetching monthly sales data from ${startDate} to ${endDate}`,
            );

            const response = await apiService.get<ApiResponse>(
                "/stats/getsalemonthwise",
                {
                    sDate: startDate,
                    eDate: endDate,
                },
            );

            console.log("API Response:", response);

            if (response.status !== "Success") {
                throw new Error(
                    response.message || "Failed to fetch sales data",
                );
            }

            console.log("Sales data received:", response.data);
            setSalesData(response.data || []);
        } catch (error) {
            console.error("Error fetching sales data:", error);
            setSalesData([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSalesData(startMonth, endMonth);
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

    const processChartData = () => {
        if (!salesData || salesData.length === 0)
            return { categories: [], series: [] };

        const months = [...new Set(salesData.map((item) => item.monthYear))];
        const categories = [...new Set(salesData.map((item) => item.category))];

        const series = categories.map((category) => ({
            name: category,
            data: months.map((month) => {
                const item = salesData.find(
                    (d) => d.monthYear === month && d.category === category,
                );
                return item ? parseFloat(item.sale) : 0;
            }),
        }));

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
                text: "Sales Amount",
            },
            labels: {
                formatter: (val: number) =>
                    val.toLocaleString("en-us", { maximumFractionDigits: 0 }),
            },
        },
        fill: {
            opacity: 1,
        },
        tooltip: {
            y: {
                formatter: (val: number) =>
                    val.toLocaleString("en-us", {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                    }),
            },
        },
        legend: {
            position: "top",
            horizontalAlign: "center",
        },
    };

    return (
        <DashboardCard
            title="Monthly Sales by Category"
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

export default MonthlySalesCategory;

"use client";

import React, { useEffect, useState } from "react";
import DashboardCard from "./DashboardCard";
import dynamic from "next/dynamic";
import { CircularProgress, Box } from "@mui/material";
import dayjs from "dayjs";
import apiService from "@/lib/api-service";

const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

interface SalesDaywiseData {
    totalSale: number;
    creditSale: number;
    cashSale: number;
    recovery: number;
    quantity: number;
    date: string;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: SalesDaywiseData[];
    message?: string;
}

const ThirtyDaysSalesChart = () => {
    const [salesData, setSalesData] = useState<SalesDaywiseData[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchSalesData = async () => {
        setLoading(true);
        try {
            const sDate = dayjs().subtract(30, "day").format("YYYY-MM-DD");
            const eDate = dayjs().subtract(1, "day").format("YYYY-MM-DD");

            console.log(`Fetching sales data from ${sDate} to ${eDate}`);

            const response = await apiService.get<ApiResponse>(
                "/stats/getsaledaywise",
                {
                    sDate: sDate,
                    eDate: eDate,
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
        fetchSalesData();
    }, []);

    const credit = "#ff9194";
    const noncredit = "#81c784";
    const total = "#49beff";

    const xAxisCategories = salesData.map((sale) => sale.date);

    const optionsColumnChart: ApexCharts.ApexOptions = {
        chart: {
            type: "line",
            fontFamily: "'Plus Jakarta Sans', sans-serif;",
            toolbar: {
                show: true,
            },
            height: "100%",
        },
        colors: [credit, noncredit, total],
        stroke: {
            curve: "smooth",
            width: 4,
        },
        xaxis: {
            categories: xAxisCategories,
            axisBorder: {
                show: false,
            },
            tickPlacement: "on",
        },
        yaxis: {
            labels: {
                formatter: (val: number) =>
                    val.toLocaleString("en-us", { maximumFractionDigits: 2 }),
            },
        },
        legend: {
            show: true,
        },
        markers: {
            size: 2,
        },
        dataLabels: {
            background: {
                borderRadius: 4,
            },
        },
        tooltip: {
            shared: true,
            intersect: false,
            y: {
                formatter: (val: number) =>
                    val.toLocaleString("en-us", { maximumFractionDigits: 2 }),
            },
        },
    };

    const seriesColumnChart: ApexAxisChartSeries = [
        {
            name: "Credit Sales",
            data: salesData.map((sale) => sale.creditSale),
        },
        {
            name: "Non-Credit Sales",
            data: salesData.map((sale) => sale.cashSale),
        },
        {
            name: "Total Sales",
            data: salesData.map((sale) => sale.totalSale),
        },
    ];

    return (
        <DashboardCard title="30 Days Sales Chart">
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
                    <Chart
                        options={optionsColumnChart}
                        series={seriesColumnChart}
                        type="line"
                        height="100%"
                        width="100%"
                    />
                </Box>
            )}
        </DashboardCard>
    );
};

export default ThirtyDaysSalesChart;

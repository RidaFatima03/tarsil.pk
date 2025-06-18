"use client";

import { Box } from "@mui/material";
import ThirtyDaysSalesChart from "@/components/dashboard/ThirtyDaysSalesChart";
import DayPerformance from "@/components/dashboard/DayPerformance";
import CashFlow from "@/components/dashboard/CashFlow";
import OperatingProfitLoss from "@/components/dashboard/OperatingProfitLoss";
import ReceivableAmount from "@/components/dashboard/ReceivableAmount";
import MonthlySalesCategory from "@/components/dashboard/MonthlySalesByCategory";
import NewClosedCustomers from "@/components/dashboard/NewClosedCustomers";

const Dashboard = () => {
    return (
        <Box
            sx={{
                p: 2,
                width: "100%",
                display: "flex",
                flexDirection: "column",
                boxSizing: "border-box",
                overflow: "auto",
                gap: 2,
            }}
        >
            <Box sx={{ width: "100%", height: "500px" }}>
                <ThirtyDaysSalesChart />
            </Box>
            <Box sx={{ width: "100%", height: "500px" }}>
                <DayPerformance />
            </Box>
            <Box sx={{ display: "flex", gap: 2, height: "500px" }}>
                <Box sx={{ width: "60%" }}>
                    <CashFlow />
                </Box>
                <Box
                    sx={{
                        width: "40%",
                        display: "flex",
                        flexDirection: "column",
                        gap: 2,
                    }}
                >
                    <Box
                        sx={{
                            flex: 1,
                            border: "2px dashed #ccc",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                        }}
                    >
                        <span style={{ color: "#999" }}>
                            &quot;use client&quot;; Future component space
                        </span>
                    </Box>
                    <Box sx={{ flex: 1 }}>
                        <ReceivableAmount />
                    </Box>
                </Box>
            </Box>
            <Box sx={{ width: "100%", height: "500px" }}>
                <OperatingProfitLoss />
            </Box>
            <Box sx={{ display: "flex", gap: 2, height: "500px" }}>
                <Box sx={{ flex: 1 }}>
                    <MonthlySalesCategory />
                </Box>
                <Box
                    sx={{
                        flex: 1,
                        border: "2px dashed #ccc",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    <span style={{ color: "#999" }}>Card 2</span>
                </Box>
                <Box sx={{ flex: 1 }}>
                    <NewClosedCustomers />
                </Box>
            </Box>
        </Box>
    );
};

export default Dashboard;

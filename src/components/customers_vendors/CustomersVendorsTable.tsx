"use client";

import React, { useState } from "react";
import { Tabs, Tab, Box } from "@mui/material";
import { Rights } from "@/types/rights";
import DataTable from "../DataTable";

interface CustomersVendorsTableProps {
    rights: Set<Rights>;
}

const dummyCustomers = Array.from({ length: 23 }).map((_, i) => ({
    id: i + 1,
    name: `Customer ${i + 1}`,
    contact: `customer${i + 1}@example.com`,
}));

const dummyVendors = Array.from({ length: 17 }).map((_, i) => ({
    id: i + 1,
    name: `Vendor ${i + 1}`,
    contact: `vendor${i + 1}@example.com`,
}));

const columns = [
    { field: "id", headerName: "ID", sortable: true },
    { field: "name", headerName: "Name", sortable: true },
    { field: "contact", headerName: "Contact", sortable: true },
];

const CustomersVendorsTable: React.FC<CustomersVendorsTableProps> = ({ rights }) => {
    const hasCustomers = rights.has(Rights.ManageCustomers);
    const hasVendors = rights.has(Rights.ManageVendors);

    const [tab, setTab] = useState(0);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);

    const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
        setTab(newValue);
        setPage(0);
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        setPage(newPage);
        setRowsPerPage(newRowsPerPage);
    };

    const getTableData = () => {
        const data =
            hasCustomers && hasVendors
                ? tab === 0
                    ? dummyCustomers
                    : dummyVendors
                : hasCustomers
                    ? dummyCustomers
                    : dummyVendors;

        return {
            fullData: data,
            paginatedData: data.slice(
                page * rowsPerPage,
                page * rowsPerPage + rowsPerPage
            ),
        };
    };

    const { fullData, paginatedData } = getTableData();

    return (
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                height: "calc(100vh - 120px)", // adjust as needed
                padding: 2,
                boxSizing: "border-box",
            }}
        >
            {(hasCustomers && hasVendors) && (
                <Tabs
                    value={tab}
                    onChange={handleTabChange}
                    variant="fullWidth"
                    sx={{
                        mb: 2,
                        borderBottom: "1px solid #ddd",
                        '& .MuiTab-root': {
                            flex: 1,
                            fontWeight: 500,
                            fontSize: 16,
                            color: 'rgba(0, 0, 0, 0.6)',
                        },
                        '& .Mui-selected': {
                            color: '#1976d2',
                        },
                        '& .MuiTabs-indicator': {
                            backgroundColor: '#1976d2',
                        },
                    }}
                >
                    <Tab label="Customers" />
                    <Tab label="Vendors" />
                </Tabs>
            )}

            <DataTable
                data={paginatedData}
                columns={columns}
                totalRecords={fullData.length}
                actions={true}
                bulkActions={true}
                search={true}
                sorting={true}
                pagination={true}
                page={page}
                rowsPerPage={rowsPerPage}
                onPageChange={handlePageChange}
                onEdit={(row) => console.log("Edit", row)}
                onDelete={(row) => console.log("Delete", row)}
                onBulkDelete={(selected) => console.log("Bulk delete", selected)}
                renderToolbarLeft={() => null} // ⛔ removed the <h2>{title}</h2>
            />
        </Box>
    );
};

export default CustomersVendorsTable;

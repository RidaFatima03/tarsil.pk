"use client";

import React, { useState, useEffect, useCallback } from "react";
import DataTable from "../DataTable";
import apiService from "@/lib/api-service";
import { Button } from "@mui/material";

interface Item {
    itemId: number;
    itemName: string;
    price: number;
    purchasePrice: number;
    itemTypeId: number;
    itemTypeName: string;
    nonDisposable: boolean;
    discountPercentage: number | null;
    gstPercentage: number | null;
    priceIncludesGST: boolean;
    isDefault: boolean;
}

interface ApiResponse {
    status: string;
    statusCode: number;
    data: {
        iTotalRecords: number;
        iTotalDisplayRecords: number;
        aaData: Item[];
    };
}

type SortOrder = "asc" | "desc";

const ItemsTable: React.FC = () => {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(0);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("itemId");
    const [sortDirection, setSortDirection] = useState<SortOrder>("asc");

    const columns = [
        { field: "itemId", headerName: "ID" },
        { field: "itemName", headerName: "Name" },
        { field: "itemTypeName", headerName: "Type" },
        { field: "price", headerName: "Sale Price", sortable: false },
        {
            field: "purchasePrice",
            headerName: "Purchase Price",
            sortable: false,
        },
    ];

    const fetchItems = useCallback(async () => {
        try {
            setLoading(true);

            const payload = {
                DisplayStart: page * rowsPerPage,
                DisplayLength: rowsPerPage,
                SortCol: sortField,
                SortDir: sortDirection,
                Search: searchTerm,
            };

            const response = await apiService.post<ApiResponse>(
                "/item/getitemsfordatatable",
                payload,
            );

            if (response.status === "Success") {
                setItems(response.data.aaData);
                setTotalRecords(response.data.iTotalRecords);
            }
        } catch (error) {
            console.error("Error fetching items:", error);
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, sortField, sortDirection, searchTerm]);

    useEffect(() => {
        fetchItems();
    }, [fetchItems]);

    const handleSearch = (search: string) => {
        setSearchTerm(search);
        setPage(0);
    };

    const handleSort = (field: string, direction: SortOrder) => {
        setSortField(field);
        setSortDirection(direction);
        setPage(0);
    };

    const handlePageChange = (newPage: number, newRowsPerPage: number) => {
        setPage(newPage);
        setRowsPerPage(newRowsPerPage);
    };

    const handleEdit = (item: Item) => {
        console.log("Edit item:", item);
    };

    const handleDelete = async (item: Item) => {
        if (
            window.confirm(
                `Are you sure you want to delete "${item.itemName}"?`,
            )
        ) {
            try {
                console.log("Delete item:", item.itemId);
                fetchItems();
            } catch (error) {
                console.error("Error deleting item:", error);
            }
        }
    };

    const handleBulkDelete = async (selectedIndices: number[]) => {
        const selectedItems = selectedIndices.map((index) => items[index]);

        if (
            window.confirm(
                `Are you sure you want to delete ${selectedItems.length} items?`,
            )
        ) {
            try {
                console.log(
                    "Bulk delete items:",
                    selectedItems.map((item) => item.itemId),
                );
                fetchItems();
            } catch (error) {
                console.error("Error bulk deleting items:", error);
            }
        }
    };

    if (loading) {
        return <div>Loading items...</div>;
    }

    return (
        <div>
            <DataTable
                data={items}
                columns={columns}
                totalRecords={totalRecords}
                actions={true}
                bulkActions={true}
                search={true}
                renderToolbarLeft={() => (
                    <Button
                        variant="contained"
                        color="primary"
                        onClick={() => console.log("Add clicked")}
                    >
                        Add Item
                    </Button>
                )}
                sorting={true}
                currentSort={{ field: sortField, direction: sortDirection }}
                pagination={true}
                page={page}
                rowsPerPage={rowsPerPage}
                onSearch={handleSearch}
                onSort={handleSort}
                onPageChange={handlePageChange}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onBulkDelete={handleBulkDelete}
            />
        </div>
    );
};

export default ItemsTable;

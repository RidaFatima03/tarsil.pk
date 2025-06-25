"use client";

import React, { useState, useEffect, useCallback } from "react";
import DataTable from "../DataTable";
import apiService from "@/lib/api-service";
import { Button } from "@mui/material";
import { Rights } from "@/types/rights";
import AddItemModal, { ItemFormData } from "./AddItemModal";
import EditItemModal from "./EditItemModal";
import ConfirmDialog from "../ConfirmDialog";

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

interface DeleteApiResponse {
    status: string;
    statusCode: number;
    data: string;
}

type SortOrder = "asc" | "desc";

interface ItemsTableProps {
    rights: Set<Rights>;
}

const ItemsTable: React.FC<ItemsTableProps> = ({ rights }) => {
    const [items, setItems] = useState<Item[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(0);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("itemId");
    const [sortDirection, setSortDirection] = useState<SortOrder>("asc");
    const [addModalOpen, setAddModalOpen] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [editingItemId, setEditingItemId] = useState<number>(0);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
    const [itemToDelete, setItemToDelete] = useState<Item | null>(null);
    const [itemsToDelete, setItemsToDelete] = useState<Item[]>([]);
    const [clearTableSelection, setClearTableSelection] = useState(false);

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
                setTotalRecords(
                searchTerm?.trim()
                    ? response.data.iTotalDisplayRecords
                    : response.data.iTotalRecords
                );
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
        setEditingItemId(item.itemId);
        setEditModalOpen(true);
    };

    const handleDelete = async (item: Item) => {
        setItemToDelete(item);
        setDeleteConfirmOpen(true);
    };

    const handleConfirmDelete = async () => {
        if (!itemToDelete) return;

        try {
            const result = await apiService.delete<DeleteApiResponse>(
                `/item/deleteitem/${itemToDelete.itemId}`,
            );

            if (result.status === "Success") {
                console.log("Item deleted successfully");
                fetchItems();
            } else {
                console.error("Failed to delete item:", result);
                alert(
                    `Failed to delete item: ${result.data || "Unknown error"}`,
                );
            }
        } catch (error) {
            console.error("Error deleting item:", error);
            alert("An error occurred while deleting the item");
        } finally {
            setDeleteConfirmOpen(false);
            setItemToDelete(null);
        }
    };

    const handleBulkDelete = (selectedIndices: number[]) => {
        const selectedItems = selectedIndices.map((index) => items[index]);
        setItemsToDelete(selectedItems);
        setBulkDeleteConfirmOpen(true);
    };

    const handleConfirmBulkDelete = async () => {
        try {
            const deletePromises = itemsToDelete.map((item) =>
                apiService.delete(`/item/deleteitem/${item.itemId}`),
            );

            const results = await Promise.allSettled(deletePromises);

            const successful = results.filter(
                (result) => result.status === "fulfilled",
            );
            const failed = results.filter(
                (result) => result.status === "rejected",
            );

            if (failed.length > 0) {
                console.log("Some deletions failed:", failed);
                alert(
                    `${successful.length} items deleted, ${failed.length} failed`,
                );
            } else {
                console.log("All items deleted successfully");
            }

            fetchItems();
            setClearTableSelection(true);
            setTimeout(() => setClearTableSelection(false), 100);
        } catch (error) {
            console.error("Error bulk deleting items:", error);
            alert("An error occurred while deleting the items");
        } finally {
            setBulkDeleteConfirmOpen(false);
            setItemsToDelete([]);
        }
    };

    const handleAddModalOpen = (): void => {
        setAddModalOpen(true);
    };

    const handleAddModalClose = (): void => {
        setAddModalOpen(false);
    };

    const handleItemAdded = (item: ItemFormData): void => {
        console.log("New item created:", item);
        fetchItems();
        setAddModalOpen(false);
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
                onAddItemClick={handleAddModalOpen}
                renderToolbarLeft={() => (
                    <Button
                        variant="contained"
                        size="small"
                        color="primary"
                        sx={{
                            backgroundColor: "#007bff",
                            "&:hover": { backgroundColor: "#0069d9" },
                            textTransform: "none",
                            minWidth: 85,
                        }}
                        onClick={handleAddModalOpen}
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
                clearSelection={clearTableSelection}
                initialSearchTerm={searchTerm}
            />
            <AddItemModal
                open={addModalOpen}
                onClose={handleAddModalClose}
                onSuccess={handleItemAdded}
                rights={rights}
            />
            <EditItemModal
                open={editModalOpen}
                onClose={() => {
                    setEditModalOpen(false);
                    setEditingItemId(0);
                }}
                onSuccess={(item: ItemFormData) => {
                    console.log("Item updated:", item);
                    fetchItems();
                    setEditModalOpen(false);
                    setEditingItemId(0);
                }}
                rights={rights}
                itemId={editingItemId}
            />

            <ConfirmDialog
                open={deleteConfirmOpen}
                title="Delete Item"
                message={`Are you sure you want to delete "${itemToDelete?.itemName}"? This action cannot be undone.`}
                confirmText="Delete"
                cancelText="Cancel"
                severity="error"
                onConfirm={handleConfirmDelete}
                onCancel={() => {
                    setDeleteConfirmOpen(false);
                    setItemToDelete(null);
                }}
            />

            <ConfirmDialog
                open={bulkDeleteConfirmOpen}
                title="Delete Multiple Items"
                message={`Are you sure you want to delete ${itemsToDelete.length} items? This action cannot be undone.`}
                confirmText="Delete All"
                cancelText="Cancel"
                severity="error"
                onConfirm={handleConfirmBulkDelete}
                onCancel={() => {
                    setBulkDeleteConfirmOpen(false);
                    setItemsToDelete([]);
                }}
            />
        </div>
    );
};

export default ItemsTable;

"use client";

import React, { useState, useEffect } from 'react';
import DataTable from '../DataTable'; // Adjust path as needed
import apiService from '@/lib/api-service'; // Adjust path as needed

// Define the Item interface based on your API response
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

  // Define columns
  const columns = [
    { field: "itemId", headerName: "ID" },
    { field: 'itemName', headerName: 'Name' },
    { field: 'itemTypeName', headerName: 'Type' },
    { field: 'price', headerName: 'Sale Price', sortable: false },
    { field: 'purchasePrice', headerName: 'Purchase Price', sortable: false },
  ];

  // Fetch items from API
  const fetchItems = async () => {
    try {
      setLoading(true);
      
      const payload = {
        DisplayStart: page * rowsPerPage,
        DisplayLength: rowsPerPage,
        SortCol: sortField,
        SortDir: sortDirection,
        Search: searchTerm
      };

      const response = await apiService.post<ApiResponse>('/item/getitemsfordatatable', payload);
      
      if (response.status === "Success") {
        setItems(response.data.aaData);
        setTotalRecords(response.data.iTotalRecords);
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  // Load data on mount and when parameters change
  useEffect(() => {
    fetchItems();
  }, [page, rowsPerPage, searchTerm, sortField, sortDirection]);

  // Handle search
  const handleSearch = (search: string) => {
    setSearchTerm(search);
    setPage(0); // Reset to first page when searching
  };

  // Handle sorting
  const handleSort = (field: string, direction: SortOrder) => {
    setSortField(field);
    setSortDirection(direction);
    setPage(0); // Reset to first page when sorting
  };

  // Handle pagination
  const handlePageChange = (newPage: number, newRowsPerPage: number) => {
    setPage(newPage);
    setRowsPerPage(newRowsPerPage);
  };

  // Handle edit
  const handleEdit = (item: Item, index: number) => {
    console.log('Edit item:', item);
    // Navigate to edit page or open modal
  };

  // Handle delete
  const handleDelete = async (item: Item, index: number) => {
    if (window.confirm(`Are you sure you want to delete "${item.itemName}"?`)) {
      try {
        // Replace with your actual delete endpoint
        // await apiService.delete(`/item/${item.itemId}`);
        console.log('Delete item:', item.itemId);
        
        // Refresh the data
        fetchItems();
      } catch (error) {
        console.error('Error deleting item:', error);
      }
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async (selectedIndices: number[]) => {
    const selectedItems = selectedIndices.map(index => items[index]);
    
    if (window.confirm(`Are you sure you want to delete ${selectedItems.length} items?`)) {
      try {
        // Replace with your actual bulk delete logic
        console.log('Bulk delete items:', selectedItems.map(item => item.itemId));
        
        // Refresh the data
        fetchItems();
      } catch (error) {
        console.error('Error bulk deleting items:', error);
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
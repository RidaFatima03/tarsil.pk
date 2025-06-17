'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination,
  TextField,
  Button,
  Box,
  Typography,
  Chip
} from '@mui/material';
import apiService from '@/lib/api-service';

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

interface ItemsResponse {
  status: string;
  statusCode: number;
  data: {
    iTotalRecords: number;
    iTotalDisplayRecords: number;
    aaData: Item[];
  };
}

export default function ItemsTable() {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [search, setSearch] = useState('');
  const [sortCol, setSortCol] = useState('itemId');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const fetchItems = async () => {
    setLoading(true);
    try {
      const data = await apiService.post<ItemsResponse>('/item/getitemsfordatatable', {
        DisplayStart: page * rowsPerPage,
        DisplayLength: rowsPerPage,
        SortCol: sortCol,
        SortDir: sortDir,
        Search: search,
      });

      if (data.status === 'Success') {
        setItems(data.data.aaData);
        setTotalItems(data.data.iTotalDisplayRecords);
      }
    } catch (error) {
      console.error('Error fetching items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, [page, rowsPerPage, sortCol, sortDir]);

  const handleSearch = () => {
    setPage(0); // Reset to first page when searching
    fetchItems();
  };

  const handleClearSearch = () => {
    setSearch('');
    setPage(0);
    fetchItems();
  };

  const handleChangePage = (event: unknown, newPage: number) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  return (
    <Box sx={{ width: '100%' }}>
      <Typography variant="h4" gutterBottom>
        Items Management
      </Typography>

      {/* Search Bar */}
      <Box sx={{ display: 'flex', gap: 2, mb: 3, alignItems: 'center' }}>
        <TextField
          label="Search items..."
          variant="outlined"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
          sx={{ flexGrow: 1 }}
        />
        <Button variant="contained" onClick={handleSearch}>
          Search
        </Button>
        <Button variant="outlined" onClick={handleClearSearch}>
          Clear
        </Button>
      </Box>

      {/* Items Table */}
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Item ID</TableCell>
              <TableCell>Item Name</TableCell>
              <TableCell align="right">Sale Price</TableCell>
              <TableCell align="right">Purchase Price</TableCell>
              <TableCell>Type</TableCell>
              <TableCell align="center">Non-Disposable</TableCell>
              <TableCell align="center">Default</TableCell>
              <TableCell>Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  Loading...
                </TableCell>
              </TableRow>
            ) : items.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} align="center">
                  No items found
                </TableCell>
              </TableRow>
            ) : (
              items.map((item) => (
                <TableRow key={item.itemId}>
                  <TableCell>{item.itemId}</TableCell>
                  <TableCell>{item.itemName}</TableCell>
                  <TableCell align="right">
                    {item.price?.toFixed(2) || 'N/A'}
                  </TableCell>
                  <TableCell align="right">
                    {item.purchasePrice?.toFixed(2) || 'N/A'}
                  </TableCell>
                  <TableCell>{item.itemTypeName}</TableCell>
                  <TableCell align="center">
                    {item.nonDisposable ? (
                      <Chip label="Yes" color="primary" size="small" />
                    ) : (
                      <Chip label="No" variant="outlined" size="small" />
                    )}
                  </TableCell>
                  <TableCell align="center">
                    {item.isDefault ? (
                      <Chip label="Default" color="success" size="small" />
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell>
                    <Button size="small" variant="outlined">
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination */}
      <TablePagination
        rowsPerPageOptions={[5, 10, 25, 50]}
        component="div"
        count={totalItems}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
      />
    </Box>
  );
}
"use client";

import React, { useState } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Checkbox,
  Toolbar,
  Typography,
  Button,
  TextField,
  InputAdornment,
  TablePagination
} from '@mui/material';
import { IconEdit, IconTrash, IconSearch } from '@tabler/icons-react';

interface Column {
  field: string;
  headerName?: string;
}

interface DataTableProps {
  data?: any[];
  columns?: Column[];
  actions?: boolean;
  bulkActions?: boolean;
  search?: boolean;
  onSearch?: (searchTerm: string) => void;
  pagination?: boolean;
  onPageChange?: (page: number, rowsPerPage: number) => void;
  onEdit?: (row: any, index: number) => void;
  onDelete?: (row: any, index: number) => void; 
  onBulkDelete?: (selectedIndices: number[]) => void; 
}

const DataTable: React.FC<DataTableProps> = ({ data = [], columns = [], actions = false, bulkActions = false, search = false, onSearch, pagination = false, onPageChange, onEdit, onDelete, onBulkDelete }) => {
    const [selected, setSelected] = useState<number[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [page, setPage] = useState<number>(0);
    const [rowsPerPage, setRowsPerPage] = useState<number>(10);

    const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            const newSelected = data.map((_, index) => index);
            setSelected(newSelected);
        }
        else {
            setSelected([])
        }
    }

    const handleSelectRow = (index: number) => {
        const selectedIndex = selected.indexOf(index);
        let newSelected: number[] = [];

        if (selectedIndex === -1) {
        newSelected = [...selected, index];
        } else if (selectedIndex === 0) {
        newSelected = selected.slice(1);
        } else if (selectedIndex === selected.length - 1) {
        newSelected = selected.slice(0, -1);
        } else if (selectedIndex > 0) {
        newSelected = [
            ...selected.slice(0, selectedIndex),
            ...selected.slice(selectedIndex + 1),
        ];
        }

        setSelected(newSelected);
    };
  
    return (
        <>
        {bulkActions && (
            <Toolbar sx={{ 
                backgroundColor: selected.length > 0 ? 'rgba(25, 118, 210, 0.08)' : 'transparent',
                border: '1px solid #e0e0e0',
                borderRadius: '4px 4px 0 0'
            }}>
                {selected.length > 0 ? (
                <>
                    <Typography variant="subtitle1" component="div" sx={{ flex: '1 1 100%' }}>
                        {selected.length} selected
                    </Typography>
                    <Button 
                        variant="contained" 
                        color="error" 
                        size="small"
                        startIcon={<IconTrash size={16} />}
                        onClick={() => {
                            onBulkDelete?.(selected);
                            setSelected([]);
                        }}
                        sx={{ whiteSpace: "nowrap" }}
                    >
                        Delete Selected
                    </Button>
                </>
                ) : (
                <div style={{ height: '48px', width: '100%', display: "flex", alignItems: "center" }}>
                    {search && (
                        <TextField
                            size="small"
                            placeholder="Search..."
                            value={searchTerm}
                            sx={{ width: 300 }}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                    onSearch?.(searchTerm);
                                }
                            }}
                            InputProps={{
                                endAdornment: (
                                    <InputAdornment position="end">
                                    <IconButton 
                                        size="small"
                                        onClick={() => onSearch?.(searchTerm)}
                                        edge="end"
                                    >
                                        <IconSearch size={16} />
                                    </IconButton>
                                    </InputAdornment>
                                ),
                            }}
                        />
                        )}
                </div>
                )}
            </Toolbar>
        )}
        <TableContainer component={Paper}>
        <Table sx={{ '& .MuiTableCell-root': { borderBottom: '1px solid #e0e0e0' } }}>
            <TableHead sx={{ backgroundColor: "primary.light"}}>
            <TableRow>
                {bulkActions && (
                    <TableCell padding="checkbox">
                        <Checkbox
                        indeterminate={selected.length > 0 && selected.length < data.length}
                        checked={data.length > 0 && selected.length === data.length}
                        onChange={handleSelectAll}
                        />
                    </TableCell>
                )}
                {columns.map((column) => (
                    <TableCell key={column.field}>
                        {column.headerName || column.field}
                    </TableCell>
                ))}
                {actions && (
                    <TableCell>Actions</TableCell>
                )}
            </TableRow>
            </TableHead>
            <TableBody>
            {data.map((row, index) => (
                <TableRow 
                    key={row.id || index}
                    hover
                    selected={bulkActions && selected.indexOf(index) !== -1}
                    sx={{ 
                        "&:hover": {
                            backgroundColor: "primary.light",
                        }
                    }}
                >
                    {bulkActions && (
                        <TableCell padding="checkbox">
                            <Checkbox
                                checked={selected.indexOf(index) !== -1}
                                onChange={() => handleSelectRow(index)}
                                sx={{
                                    '&:not(.Mui-checked) .MuiSvgIcon-root': {
                                        color: 'black'
                                    }
                                }}
                            />
                        </TableCell>
                    )}
                    {columns.map((column) => (
                        <TableCell key={column.field}>
                            {row[column.field]}
                        </TableCell>
                    ))}
                    {actions && (
                        <TableCell>
                            <IconButton color='primary' size='small' onClick={() => onEdit?.(row, index)}>
                                <IconEdit size={16} />
                            </IconButton>
                            <IconButton color='error' size='small' onClick={() => onDelete?.(row, index)}>
                                <IconTrash size={16} />
                            </IconButton>
                        </TableCell>
                    )}
                </TableRow>
            ))}
            </TableBody>
        </Table>
        </TableContainer>
        {pagination && (
            <TablePagination
                component="div"
                count={data.length}
                page={page}
                onPageChange={(_, newPage) => {
                    setPage(newPage)
                    onPageChange?.(newPage, rowsPerPage);
                }}
                rowsPerPage={rowsPerPage}
                onRowsPerPageChange={(event) => {
                    const newRowsPerPage = parseInt(event.target.value, 10);
                    setRowsPerPage(newRowsPerPage);
                    setPage(0);
                    onPageChange?.(0, newRowsPerPage);
                }}
                rowsPerPageOptions={[5, 10, 25, 50, 100]}
            />
        )}
        </>
    );
};

export default DataTable;
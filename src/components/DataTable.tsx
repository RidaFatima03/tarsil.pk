"use client";

import React, { useEffect, useState } from "react";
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
    TablePagination,
    TableSortLabel,
} from "@mui/material";
import { IconEdit, IconTrash, IconSearch } from "@tabler/icons-react";

interface Column {
    field: string;
    headerName?: string;
    sortable?: boolean;
}

type SortOrder = "asc" | "desc";

interface SortConfig {
    field: string;
    direction: SortOrder;
}

interface DataTableProps {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    data?: any[];
    columns?: Column[];
    totalRecords?: number;
    actions?: boolean;
    bulkActions?: boolean;
    search?: boolean;
    renderToolbarLeft?: () => React.ReactNode;
    sorting?: boolean;
    currentSort?: SortConfig;
    onSearch?: (searchTerm: string) => void;
    onSort?: (field: string, direction: SortOrder) => void;
    pagination?: boolean;
    page?: number;
    rowsPerPage?: number;
    onPageChange?: (page: number, rowsPerPage: number) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onEdit?: (row: any, index: number) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onDelete?: (row: any, index: number) => void;
    onBulkDelete?: (selectedIndices: number[]) => void;
}

const DataTable: React.FC<DataTableProps> = ({
    data = [],
    columns = [],
    totalRecords,
    actions = false,
    bulkActions = false,
    search = false,
    renderToolbarLeft,
    sorting = false,
    currentSort,
    onSearch,
    onSort,
    pagination = false,
    page = 0,
    rowsPerPage = 10,
    onPageChange,
    onEdit,
    onDelete,
    onBulkDelete,
}) => {
    const [selected, setSelected] = useState<number[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(
        currentSort || null,
    );

    useEffect(() => {
        if (currentSort) {
            setSortConfig(currentSort);
        }
    }, [currentSort]);

    const handleSelectAll = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.checked) {
            const newSelected = data.map((_, index) => index);
            setSelected(newSelected);
        } else {
            setSelected([]);
        }
    };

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

    const handleSort = (field: string) => {
        if (!sorting) return;

        let direction: SortOrder = "asc";

        if (sortConfig && sortConfig.field === field) {
            direction = sortConfig.direction === "asc" ? "desc" : "asc";
        }

        setSortConfig({ field, direction });
        onSort?.(field, direction);
    };

    const getSortedData = () => {
        if (!sorting || !sortConfig) return data;

        if (onSort) return data;

        return [...data].sort((a, b) => {
            const aValue = a[sortConfig.field];
            const bValue = b[sortConfig.field];

            if (aValue === null || aValue === undefined) return 1;
            if (bValue === null || bValue === undefined) return -1;

            if (typeof aValue === "string" && typeof bValue === "string") {
                return sortConfig.direction === "asc"
                    ? aValue.localeCompare(bValue)
                    : bValue.localeCompare(aValue);
            }

            if (typeof aValue === "number" && typeof bValue === "number") {
                return sortConfig.direction === "asc"
                    ? aValue - bValue
                    : bValue - aValue;
            }

            const aStr = String(aValue);
            const bStr = String(bValue);
            return sortConfig.direction === "asc"
                ? aStr.localeCompare(bStr)
                : bStr.localeCompare(aStr);
        });
    };

    const displayData = getSortedData();

    return (
        <>
            {bulkActions && (
                <Toolbar
                    sx={{
                        backgroundColor:
                            selected.length > 0
                                ? "rgba(25, 118, 210, 0.08)"
                                : "transparent",
                        border: "1px solid #e0e0e0",
                        borderRadius: "4px 4px 0 0",
                    }}
                >
                    {selected.length > 0 ? (
                        <>
                            <Typography
                                variant="subtitle1"
                                component="div"
                                sx={{ flex: "1 1 100%" }}
                            >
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
                        <div
                            style={{
                                height: "48px",
                                width: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                            }}
                        >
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
                                        if (e.key === "Enter") {
                                            onSearch?.(searchTerm);
                                        }
                                    }}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    size="small"
                                                    onClick={() =>
                                                        onSearch?.(searchTerm)
                                                    }
                                                    edge="end"
                                                >
                                                    <IconSearch size={16} />
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                />
                            )}
                            <div>{renderToolbarLeft?.()}</div>
                        </div>
                    )}
                </Toolbar>
            )}
            <TableContainer component={Paper}>
                <Table
                    sx={{
                        "& .MuiTableCell-root": {
                            borderBottom: "1px solid #e0e0e0",
                        },
                    }}
                >
                    <TableHead sx={{ backgroundColor: "primary.light" }}>
                        <TableRow>
                            {bulkActions && (
                                <TableCell padding="checkbox">
                                    <Checkbox
                                        indeterminate={
                                            selected.length > 0 &&
                                            selected.length < data.length
                                        }
                                        checked={
                                            data.length > 0 &&
                                            selected.length === data.length
                                        }
                                        onChange={handleSelectAll}
                                    />
                                </TableCell>
                            )}
                            {columns.map((column) => (
                                <TableCell key={column.field}>
                                    {sorting && column.sortable !== false ? (
                                        <TableSortLabel
                                            active={
                                                sortConfig?.field ===
                                                column.field
                                            }
                                            direction={
                                                sortConfig?.field ===
                                                column.field
                                                    ? sortConfig.direction
                                                    : "asc"
                                            }
                                            onClick={() =>
                                                handleSort(column.field)
                                            }
                                            sx={{
                                                "&:hover": {
                                                    color: "primary.main",
                                                    "& .MuiTableSortLabel-icon":
                                                        {
                                                            color: "primary.main",
                                                        },
                                                },
                                                "&.Mui-active": {
                                                    color: "primary.main",
                                                    "& .MuiTableSortLabel-icon":
                                                        {
                                                            color: "primary.main",
                                                        },
                                                },
                                            }}
                                        >
                                            {column.headerName || column.field}
                                        </TableSortLabel>
                                    ) : (
                                        column.headerName || column.field
                                    )}
                                </TableCell>
                            ))}
                            {actions && <TableCell>Actions</TableCell>}
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {displayData.map((row, index) => (
                            <TableRow
                                key={row.id || index}
                                hover
                                selected={
                                    bulkActions &&
                                    selected.indexOf(index) !== -1
                                }
                                sx={{
                                    "&:hover": {
                                        backgroundColor: "primary.light",
                                    },
                                }}
                            >
                                {bulkActions && (
                                    <TableCell padding="checkbox">
                                        <Checkbox
                                            checked={
                                                selected.indexOf(index) !== -1
                                            }
                                            onChange={() =>
                                                handleSelectRow(index)
                                            }
                                            sx={{
                                                "&:not(.Mui-checked) .MuiSvgIcon-root":
                                                    {
                                                        color: "black",
                                                    },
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
                                        <IconButton
                                            color="primary"
                                            size="small"
                                            onClick={() => onEdit?.(row, index)}
                                        >
                                            <IconEdit size={16} />
                                        </IconButton>
                                        <IconButton
                                            color="error"
                                            size="small"
                                            onClick={() =>
                                                onDelete?.(row, index)
                                            }
                                        >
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
                    count={totalRecords || displayData.length}
                    page={page}
                    onPageChange={(_, newPage) => {
                        onPageChange?.(newPage, rowsPerPage);
                    }}
                    rowsPerPage={rowsPerPage}
                    onRowsPerPageChange={(event) => {
                        const newRowsPerPage = parseInt(event.target.value, 10);
                        onPageChange?.(0, newRowsPerPage);
                    }}
                    rowsPerPageOptions={[5, 10, 25, 50, 100]}
                />
            )}
        </>
    );
};

export default DataTable;

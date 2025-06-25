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
    TableSortLabel,
} from "@mui/material";
import { IconEdit, IconTrash, IconSearch } from "@tabler/icons-react";
import { useTheme, useMediaQuery, Tooltip, Stack } from "@mui/material";
import { IconX, IconPlus, IconRefresh } from "@tabler/icons-react";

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
    onEdit?: (row: any) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    onDelete?: (row: any) => void;
    onBulkDelete?: (selectedIndices: number[]) => void;
    clearSelection?: boolean;
    onAddItemClick?: () => void;
    initialSearchTerm?: string;
}

const DataTable: React.FC<DataTableProps> = ({
    data = [],
    columns = [],
    totalRecords,
    actions = false,
    bulkActions = false,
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
    clearSelection,
    onAddItemClick,
    initialSearchTerm,
}) => {
    const theme = useTheme();
    const isSmallScreen = useMediaQuery(theme.breakpoints.down("sm"));

    const [selected, setSelected] = useState<number[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>(initialSearchTerm || "");
    const [sortConfig, setSortConfig] = useState<SortConfig | null>(
        currentSort || null,
    );

    useEffect(() => {
        if (currentSort) {
            setSortConfig(currentSort);
        }
    }, [currentSort]);

    useEffect(() => {
        if (clearSelection) {
            setSelected([]);
        }
    }, [clearSelection]);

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
                        position: "sticky",
                        top: 0,
                        zIndex: 3,
                        backgroundColor: "white",
                        borderBottom: "1px solid #e0e0e0",
                        padding: "12px 16px",
                        display: "flex",
                        flexWrap: "wrap",
                        gap: 1.5,
                        alignItems: "center",
                        justifyContent: "space-between",
                    }}
                >
                    {selected.length > 0 ? (
                        <>
                            <Typography sx={{ flexGrow: 1 }}>
                                {selected.length} selected
                            </Typography>
                            <Button
                                variant="contained"
                                color="error"
                                size="small"
                                startIcon={<IconTrash size={16} />}
                                onClick={() => onBulkDelete?.(selected)}
                            >
                                Delete Selected
                            </Button>
                        </>
                    ) : (
                        <Stack
                            direction="row"
                            spacing={0.75}
                            alignItems="center"
                            sx={{
                                width: "100%",
                                flexWrap: isSmallScreen ? "nowrap" : "wrap",
                                overflowX: isSmallScreen ? "auto" : "visible",
                            }}
                        >
                            {/* Row count selector */}
                            <TextField
                                select
                                SelectProps={{ native: true }}
                                value={rowsPerPage}
                                onChange={(e) =>
                                    onPageChange?.(
                                        0,
                                        parseInt(e.target.value, 10),
                                    )
                                }
                                size="small"
                                sx={{
                                    width: 100,
                                    "& select": {
                                        appearance: "none",
                                        padding: "6px 24px 6px 8px",
                                        background: `url("data:image/svg+xml;utf8,<svg fill='gray' height='12' viewBox='0 0 24 24' width='12' xmlns='http://www.w3.org/2000/svg'><path d='M7 10l5 5 5-5z'/></svg>") no-repeat right 8px center`,
                                        backgroundColor: "#fff",
                                        backgroundSize: "12px",
                                        fontSize: "0.875rem",
                                        borderRadius: "4px",
                                    },
                                }}
                            >
                                {[5, 10, 25, 50, 100].map((value) => (
                                    <option key={value} value={value}>
                                        {value} items
                                    </option>
                                ))}
                            </TextField>

                            <TextField
                                size="small"
                                placeholder="Search..."
                                value={searchTerm}
                                sx={{
                                    minWidth: isSmallScreen ? 100 : 240,
                                    flexGrow: 1,
                                }}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter")
                                        onSearch?.(searchTerm);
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

                            {/* Search Button */}
                            {isSmallScreen ? (
                                <Tooltip title="Search">
                                    <IconButton
                                        size="small"
                                        sx={{
                                            backgroundColor: "#28a745",
                                            color: "white",
                                        }}
                                        onClick={() => onSearch?.(searchTerm)}
                                    >
                                        <IconSearch size={18} />
                                    </IconButton>
                                </Tooltip>
                            ) : (
                                <Button
                                    size="small"
                                    variant="contained"
                                    sx={{
                                        backgroundColor: "#28a745",
                                        "&:hover": {
                                            backgroundColor: "#218838",
                                        },
                                        textTransform: "none",
                                        minWidth: 85,
                                    }}
                                    onClick={() => onSearch?.(searchTerm)}
                                >
                                    Search
                                </Button>
                            )}

                            {/* Clear Button */}
                            {searchTerm &&
                                (isSmallScreen ? (
                                    <Tooltip title="Clear">
                                        <IconButton
                                            size="small"
                                            sx={{
                                                backgroundColor: "#dc3545",
                                                color: "white",
                                            }}
                                            onClick={() => {
                                                setSearchTerm("");
                                                onSearch?.("");
                                            }}
                                        >
                                            <IconX size={18} />
                                        </IconButton>
                                    </Tooltip>
                                ) : (
                                    <Button
                                        size="small"
                                        variant="contained"
                                        sx={{
                                            backgroundColor: "#dc3545",
                                            "&:hover": {
                                                backgroundColor: "#c82333",
                                            },
                                            textTransform: "none",
                                            minWidth: 85,
                                        }}
                                        onClick={() => {
                                            setSearchTerm("");
                                            onSearch?.("");
                                        }}
                                    >
                                        Clear
                                    </Button>
                                ))}

                            {/* Add Item Button */}
                            {isSmallScreen ? (
                                <Tooltip title="Add Item">
                                    <IconButton
                                        size="small"
                                        sx={{
                                            backgroundColor: "#007bff",
                                            color: "white",
                                        }}
                                        onClick={onAddItemClick}
                                    >
                                        <IconPlus size={18} />
                                    </IconButton>
                                </Tooltip>
                            ) : (
                                renderToolbarLeft?.()
                            )}

                            {/* Refresh Button */}
                            <Tooltip title="Reset">
                                <IconButton onClick={() => onSearch?.("")}>
                                    <IconRefresh size={18} />
                                </IconButton>
                            </Tooltip>
                        </Stack>
                    )}
                </Toolbar>
            )}
            <TableContainer
                component={Paper}
                sx={{
                    maxHeight: "calc(100vh - 200px)",
                    overflowY: "auto",
                    position: "relative",
                }}
            >
                <Table
                    sx={{
                        "& .MuiTableCell-root": {
                            borderBottom: "1px solid #e0e0e0",
                        },
                    }}
                >
                    <TableHead
                        sx={{
                            position: "sticky",
                            top: 0,
                            zIndex: 2,
                            backgroundColor: "#f9f9f9",
                            boxShadow: "0 2px 4px rgba(0, 0, 0, 0.03)",
                        }}
                    >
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
                                <TableCell
                                    key={column.field}
                                    sx={{
                                        minWidth:
                                            isSmallScreen &&
                                            column.field === "itemName"
                                                ? 150
                                                : isSmallScreen &&
                                                    column.field === "itemId"
                                                  ? 40
                                                  : isSmallScreen &&
                                                      column.field ===
                                                          "itemTypeName"
                                                    ? 120
                                                    : undefined,
                                        maxWidth:
                                            isSmallScreen &&
                                            column.field === "itemId"
                                                ? 60
                                                : isSmallScreen &&
                                                    column.field === "itemName"
                                                  ? 180
                                                  : isSmallScreen &&
                                                      column.field ===
                                                          "itemTypeName"
                                                    ? 140
                                                    : undefined,
                                        whiteSpace: "nowrap",
                                        overflow: "hidden",
                                        textOverflow: "ellipsis",
                                    }}
                                >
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

                            {actions && (
                                <TableCell
                                    sx={{
                                        minWidth: isSmallScreen
                                            ? 85
                                            : undefined,
                                        maxWidth: isSmallScreen
                                            ? 85
                                            : undefined,
                                        whiteSpace: "nowrap",
                                    }}
                                >
                                    Actions
                                </TableCell>
                            )}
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
                                            onClick={() => onEdit?.(row)}
                                        >
                                            <IconEdit size={16} />
                                        </IconButton>
                                        <IconButton
                                            color="error"
                                            size="small"
                                            onClick={() => onDelete?.(row)}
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
                <div
                    style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "12px 24px",
                        backgroundColor: "#f8f9fa",
                        borderTop: "1px solid #dee2e6",
                    }}
                >
                    {/* Pagination Controls */}
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        {/* First Page Button */}
                        <IconButton
                            onClick={() => onPageChange?.(0, rowsPerPage)}
                            disabled={page === 0}
                            size="small"
                        >
                            <span style={{ fontSize: "1rem" }}>{"<<"}</span>
                        </IconButton>

                        {/* Previous Page */}
                        <IconButton
                            onClick={() => onPageChange?.(page - 1, rowsPerPage)}
                            disabled={page === 0}
                            size="small"
                        >
                            <span style={{ fontSize: "1rem" }}>{"<"}</span>
                        </IconButton>

                        {/* Dynamic Page Numbers */}
                        {(() => {
                            const totalPages = Math.ceil((totalRecords || 0) / rowsPerPage);
                            const pageButtons: (number | "ellipsis")[] = [];

                            const showFirstPages = [0, 1, 2];
                            const showLastPages = [totalPages - 3, totalPages - 2, totalPages - 1];
                            const current = page;

                            const added = new Set<number>();

                            // Helper to add a page safely
                            const tryAdd = (p: number) => {
                                if (p >= 0 && p < totalPages && !added.has(p)) {
                                    pageButtons.push(p);
                                    added.add(p);
                                }
                            };

                            // Add first 3
                            showFirstPages.forEach(tryAdd);

                            // Ellipsis between first block and current
                            if (current > 3) {
                                pageButtons.push("ellipsis");
                            }

                            // Add current if it's not already shown
                            if (!added.has(current) && current < totalPages - 3) {
                                tryAdd(current);
                            }

                            // Ellipsis between current and last block
                            if (current < totalPages - 4) {
                                pageButtons.push("ellipsis");
                            }

                            // Add last 3
                            showLastPages.forEach(tryAdd);

                            return pageButtons.map((p, index) =>
                                p === "ellipsis" ? (
                                    <span key={`ellipsis-${index}`} style={{ padding: "0 4px" }}>
                                        ...
                                    </span>
                                ) : (
                                    <Button
                                        key={`page-${p}`}
                                        variant={p === page ? "contained" : "text"}
                                        color={p === page ? "primary" : "inherit"}
                                        size="small"
                                        onClick={() => onPageChange?.(p, rowsPerPage)}
                                        sx={{ minWidth: 32 }}
                                    >
                                        {p + 1}
                                    </Button>
                                )
                            );
                        })()}

                        {/* Next Page */}
                        <IconButton
                            onClick={() => onPageChange?.(page + 1, rowsPerPage)}
                            disabled={
                                page >= Math.ceil((totalRecords || 0) / rowsPerPage) - 1
                            }
                            size="small"
                        >
                            <span style={{ fontSize: "1rem" }}>{">"}</span>
                        </IconButton>

                        {/* Last Page Button */}
                        <IconButton
                            onClick={() =>
                                onPageChange?.(
                                    Math.ceil((totalRecords || 0) / rowsPerPage) - 1,
                                    rowsPerPage
                                )
                            }
                            disabled={
                                page >= Math.ceil((totalRecords || 0) / rowsPerPage) - 1
                            }
                            size="small"
                        >
                            <span style={{ fontSize: "1rem" }}>{">>"}</span>
                        </IconButton>

                        {/* Page Selector Dropdown */}
                        <TextField
                            select
                            SelectProps={{ native: true }}
                            value={page}
                            onChange={(e) =>
                                onPageChange?.(parseInt(e.target.value), rowsPerPage)
                            }
                            size="small"
                            sx={{ ml: 1, minWidth: 90 }}
                        >
                            {Array.from({
                                length: Math.ceil((totalRecords || 0) / rowsPerPage),
                            }).map((_, i) => (
                                <option key={i} value={i}>
                                    Page {i + 1}
                                </option>
                            ))}
                        </TextField>
                    </div>

                    <Typography variant="body2">
                    {(totalRecords || 0) === 0
                        ? "No entries"
                        : `Showing ${page * rowsPerPage + 1} to ${
                            Math.min((page + 1) * rowsPerPage, totalRecords || 0)
                        } of ${totalRecords || 0} entries`}
                </Typography>

                </div>
            )}
        </>
    );
};

export default DataTable;

"use client";

import React, { useEffect, useState, useCallback } from "react";
import DataTable from "@/components/DataTable";
import apiService from "@/lib/api-service";

interface Zone {
    zoneId: number;
    zoneName: string;
}

interface ZonesApiResponse {
    status: string;
    statusCode: number;
    data: {
        iTotalRecords: number;
        iTotalDisplayRecords: number;
        aaData: Zone[];
    };
}

type SortOrder = "asc" | "desc";

const ZonesTable = () => {
    const [zones, setZones] = useState<Zone[]>([]);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(0);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [searchTerm, setSearchTerm] = useState("");
    const [sortField, setSortField] = useState("zoneId");
    const [sortDirection, setSortDirection] = useState<SortOrder>("asc");

    const columns = [
        { field: "zoneId", headerName: "Zone ID", sortable: true },
        { field: "zoneName", headerName: "Name", sortable: true },
    ];

    const fetchZones = useCallback(async () => {
        try {
            setLoading(true);

            const payload = {
                DisplayStart: page * rowsPerPage,
                DisplayLength: rowsPerPage,
                SortCol: sortField,
                SortDir: sortDirection,
                Search: searchTerm,
            };

            const response = await apiService.post<ZonesApiResponse>(
                "/territory/GetZonesForDataTable",
                payload,
            );

            if (response.status === "Success") {
                setZones(response.data.aaData);
                setTotalRecords(
                searchTerm?.trim()
                    ? response.data.iTotalDisplayRecords
                    : response.data.iTotalRecords
                );
            } else {
                console.warn(
                    "Zones fetch failed with status:",
                    response.status,
                );
            }
        } catch (error) {
            console.error("Error fetching zones:", error);
        } finally {
            setLoading(false);
        }
    }, [page, rowsPerPage, sortField, sortDirection, searchTerm]);

    useEffect(() => {
        fetchZones();
    }, [fetchZones]);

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

    const handleEdit = (row: Zone) => {
        console.log("Edit zone:", row);
    };

    const handleDelete = (row: Zone) => {
        console.log("Delete zone:", row);
    };

    if (loading) return <div>Loading zones...</div>;

    return (
        <DataTable
            data={zones}
            columns={columns}
            totalRecords={totalRecords}
            actions={true}
            bulkActions={true}
            search={true}
            sorting={true}
            pagination={true}
            page={page}
            rowsPerPage={rowsPerPage}
            currentSort={{ field: sortField, direction: sortDirection }}
            onSearch={handleSearch}
            onSort={handleSort}
            onPageChange={handlePageChange}
            onEdit={handleEdit}
            onDelete={handleDelete}
            initialSearchTerm={searchTerm}
            onBulkDelete={(selected) => {
                console.log(
                    "Bulk delete zones:",
                    selected.map((i) => zones[i]),
                );
            }}
        />
    );
};

export default ZonesTable;

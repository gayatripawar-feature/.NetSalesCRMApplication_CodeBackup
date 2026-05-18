import React from "react";
import GridPagination from "../../../Constants/GridPagination";
import { Tooltip, IconButton, Box } from "@mui/material";
import Constants from "../../../Constants";
import { FaEye } from "react-icons/fa";
import "../../../Constants/Icons/index.css";
import { FaEdit } from "react-icons/fa";
import "../index.css";
import { formatDate } from "../../../Constants/Utils/index";

const OutShareDisplayTable = ({
    rows,
    page,
    pageSize,
    totalItems,
    isLoading,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    onPageChange,
    handleEdit,
}) => {
    const ActionCell = ({ row }) => (
        <div className="action-cell">
            <Tooltip title="Edit">
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => handleEdit(row)}
                >
                    <FaEdit sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>
        </div>
    );
    const columnDefs = [
        {
            headerName: "ACTION",
            field: "actions",
            minWidth: 120,
            cellRenderer: (params) => <ActionCell row={params.data} />,
        },
        {
            headerName: "TIMESTAMP",
            field: "timestamp",
            minWidth: 120,
            valueFormatter: (p) => formatDate(p.value)
        },
        {
            headerName: "SHARE TO",
            field: "shareTo",
            minWidth: 200,
            valueFormatter: (p) => {
                if (!p.value) return "-";
                if (Array.isArray(p.value)) {
                    return p.value.join(", ");
                }
                return String(p.value);
            },
        },
        {
            headerName: "TYPE OF DOCUMENT",
            field: "documentType",
            minWidth: 200,
            valueFormatter: (p) => p.value || "-",
        },
        {
            headerName: "DOCUMENT",
            field: "files",
            minWidth: 150,
            cellRenderer: (params) => {
                const files = params.data.files || [];
                if (!files.length) return "-";
                const handleView = () => {
                    //  open each file in new tab if URL exists
                    files.forEach((file) => {
                        if (file instanceof File) {
                            // If it's a local file (not yet uploaded), create blob URL
                            const url = URL.createObjectURL(file);
                            window.open(url);
                        } else if (typeof file === "string") {
                            // If it's a URL or filename
                            window.open(file);
                        }
                    });
                };
                return (
                    <Tooltip title="View">
                        <IconButton onClick={handleView}>
                            <FaEye size={18} color={Constants.primaryColor} />
                        </IconButton>
                    </Tooltip>
                );
            },
        },
    ];
    return (
        <div className="grid-wrapper">
            <GridPagination
                columnDefs={columnDefs}
                rowData={rows}
                currentPage={page}
                pageSize={pageSize}
                totalItems={totalItems}
                gridConfig={gridConfig}
                onGridReady={onGridReady}
                handleOnGridReady={handleOnGridReady}
                isLoading={isLoading}
                paginationMode="server"
                onPageChange={onPageChange}
            />
        </div>
    );
};

export default OutShareDisplayTable;

import GridPagination from "../../Constants/GridPagination";
import { Tooltip, IconButton, Box } from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import Constants from "../../Constants";
import { formatDate } from "../../Constants/Utils";
import { FaEdit } from 'react-icons/fa';
import TooltipCell from "../../Constants/TooltipCell";
import "../../Constants/Icons/index.css";
const LeadsTable = ({
    rowData,
    page,
    pageSize,
    totalItems,
    isLoading,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    onPageChange,
    onEdit,
    onAssign,
    onDelete,
}) => {
    // ActionCell
    const ActionCell = ({ item, index, handleEdit, handleAssign, handleDelete }) => (
        <div className="action-cell">
            <Tooltip title="Edit">
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => handleEdit?.(item, index)}
                >
                    <FaEdit sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>
            <Tooltip title="Assign">
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => handleAssign?.(item, index)}
                >
                    <PersonAddIcon sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>
            <Tooltip title="WhatsApp">
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => {
                        const phone = String(item?.phone || "").replace(/\D/g, "");
                        if (phone) {
                            window.open(`https://wa.me/${phone}`, "_blank");
                        }
                    }}
                >
                    <WhatsAppIcon sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>
            <Tooltip title="Delete">
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => handleDelete?.(item, index)}
                >
                    <DeleteIcon sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>
        </div>
    );
    const columnDefs = [
        {
            headerName: "ACTIONS",
            field: "actions",
            width: 180,
            cellRenderer: (params) => (
                <ActionCell
                    item={params.data}
                    index={params.rowIndex}
                    handleEdit={onEdit}
                    handleAssign={onAssign}
                    handleDelete={onDelete}
                />
            ),
        },
        {
            headerName: "TIMESTAMP",
            width: 170,
            valueGetter: (params) =>
                params.data?.lastUpdatedDate
                    ? formatDate(params.data.lastUpdatedDate)
                    : "-",
        },
        {
            headerName: "ASSIGNED TO",
            field: "assignedToName",
            width: 200,
            valueFormatter: (p) => p.value || "Not Assigned",
        },
        {
            headerName: "LEAD NO",
            field: "id",
            width: 120,
            valueFormatter: (p) =>
                p.value ? `Lead - ${String(p.value).padStart(2, "0")}` : "-",
        },
        { headerName: "NAME", field: "name", width: 180 },
        { headerName: "MOBILE NO.", field: "phone", width: 130, cellRenderer: (params) => <TooltipCell value={params.value} />, },
        { headerName: "LOOKING FOR?", field: "interest", width: 130 },
        { headerName: "EMAIL", field: "email", width: 180 },
        { headerName: "SOURCE NAME", field: "source", width: 160 },
        { headerName: "LOCATION", field: "address", width: 180 },

        {
            headerName: "LEAD TYPE",
            width: 120,
            valueGetter: (params) =>
                params.data?.leadEnagagements?.[0]?.type || "-"
        },

        {
            headerName: "SOURCE DETAILS",
            field: "sourceDetails",
            width: 320,
            cellRenderer: (params) => <TooltipCell value={params.value?.trim() || "-"} />,
        },
    ];
    return (
        <div className="grid-wrapper">
            <GridPagination
                columnDefs={columnDefs}
                rowData={rowData}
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

export default LeadsTable;

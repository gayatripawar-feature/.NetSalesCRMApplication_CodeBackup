import GridPagination from "../../../Constants/GridPagination";
import { Tooltip, Box } from "@mui/material";
import VisibilityIcon from "@mui/icons-material/Visibility";
import "../index.css";
import {formatDate} from "../../../Constants/Utils/index";

// Common document open handler
const handleOpenDocument = (url) => {
    if (url) {
        window.open(url, "_blank");
    }
};
const LandownerTable = ({
    rowData = [],
    page,
    pageSize,
    totalItems,
    isLoading,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    onPageChange,
}) => {
    //  View :
    const ViewCell = ({ value, title }) => (
        <Tooltip title={title}>
            <Box
                size="small"
                className="icon-circle icon-primary"
                onClick={() => handleOpenDocument(value)}
            >
                <VisibilityIcon sx={{ fontSize: 18 }} />
            </Box>
        </Tooltip>
    );
    // Column Definitions
    const columnDefs = [
        { headerName: "TIMESTAMP", field: "timestamp", width: 180, valueFormatter: (p) => formatDate(p.value) },
        { headerName: "PROJECT NAME", field: "projectName", width: 200 },
        { headerName: "NAME", field: "landownerName", width: 180 },
        { headerName: "AGE", field: "age", width: 100 },
        { headerName: "OCCUPATION", field: "occupation", width: 180 },
        { headerName: "MOBILE NO", field: "mobileNo", width: 160 },
        { headerName: "MAIL ID", field: "mailId", width: 220 },
        { headerName: "VILLAGE", field: "village", width: 160 },
        { headerName: "TALUKA", field: "taluka", width: 160 },
        { headerName: "DISTRICT", field: "district", width: 160 },
        {
            headerName: "RESIDENTIAL ADDRESS",
            field: "residentialAddress",
            width: 200,
            cellRenderer: (params) => (
                <ViewCell
                    value={params.value}
                    title="View Residential Address"
                />
            ),
        },
        {
            headerName: "PAN NO",
            field: "panNo",
            width: 140,
            cellRenderer: (params) => (
                <ViewCell value={params.value} title="View PAN" />
            ),
        },
        {
            headerName: "AADHAAR",
            field: "aadhaarNo",
            width: 150,
            cellRenderer: (params) => (
                <ViewCell value={params.value} title="View Aadhaar" />
            ),
        },
        {
            headerName: "PHOTO",
            field: "photo",
            width: 130,
            cellRenderer: (params) => (
                <ViewCell value={params.value} title="View Photo" />
            ),
        },
        {
            headerName: "LIGHT BILL",
            field: "lightBill",
            width: 150,
            cellRenderer: (params) => (
                <ViewCell value={params.value} title="View Light Bill" />
            ),
        },

        { headerName: "NAME OF BANK", field: "bankName", width: 180 },
        { headerName: "BANK ADDRESS", field: "bankAddress", width: 220 },
        { headerName: "ACCOUNT NO", field: "accountNo", width: 180 },
        { headerName: "IFSC CODE", field: "ifscCode", width: 150 },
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

export default LandownerTable;

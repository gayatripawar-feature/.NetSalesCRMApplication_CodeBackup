import React from "react";
import GridPagination from "../../../Constants/GridPagination";
import { Tooltip } from "@mui/material";
import { FaEye } from "react-icons/fa";
import Constants from "../../../Constants";
import IconButton from "@mui/material/IconButton";
import "../index.css";
import { formatDate } from "../../../Constants/Utils/index";

const CollectDocTable = ({
  currentRows,
  page,
  pageSize,
  totalItems,
  isLoading,
  gridConfig,
  onGridReady,
  handleOnGridReady,
  onPageChange,
}) => {
  // for Document column:
  const DocumentCell = ({ value }) => {
    const handleView = () => {
      if (!value) return;
      // If value is a File object (from local upload)
      if (value instanceof File) {
        const url = URL.createObjectURL(value);
        window.open(url);
      }
      // If value is a string (filename or URL)
      else if (typeof value === "string") {
        // If it's a URL, just open it
        window.open(value, "_blank");
      }
    };
    return (
      <Tooltip title={value ? "View Document" : "No Document"}>
        <IconButton
          size="small"
          onClick={handleView}
          disabled={!value}
        >
          <FaEye size={18} color={value ? Constants.primaryColor : "gray"} />
        </IconButton>
      </Tooltip>
    );
  };

  const columnDefs = [
    {
      headerName: "SHARED FROM",
      field: "sharedFrom",
      minWidth: 180,
      valueFormatter: (p) => p.value || "-",
      resizable: true,
    },
    {
      headerName: "TIMESTAMP",
      field: "timestamp",
      minWidth: 180,
      valueFormatter: (p) => formatDate(p.value)
    },
    {
      headerName: "SHARE TO",
      field: "shareTo",
      minWidth: 180,
      valueFormatter: (p) => p.value || "-",
    },
    {
      headerName: "TYPE OF DOCUMENT",
      field: "documentType",
      minWidth: 180,
      valueFormatter: (p) => p.value || "-",
    },
    {
      headerName: "DOCUMENT",
      field: "document",
      minWidth: 150,
      cellRenderer: (params) => <DocumentCell value={params.value} />,
    },
  ];

  return (
    <div className="grid-wrapper">
      <GridPagination
        columnDefs={columnDefs}
        rowData={currentRows}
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

export default CollectDocTable;

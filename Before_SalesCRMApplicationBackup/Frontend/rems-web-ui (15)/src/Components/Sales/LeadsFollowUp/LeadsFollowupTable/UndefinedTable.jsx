import React from "react";
import GridPagination from "../../../Constants/GridPagination";
import { buildHistory } from "../LeadsFollowupApi/leadUtils";
import { Tooltip, IconButton, Box } from "@mui/material";
import { FaEye } from "react-icons/fa";
import Constants from "../../../Constants";
import FollowUpModal from "../Utills/FollowUpModal";
import TooltipCell from "../../../Constants/TooltipCell";
import "../../../Constants/Icons/index.css";
const UndefinedTable = ({
  data,
  totalItems,
  pageSize,
  currentPage,
  onPageChange,
  onPageSizeChange
}) => {

  const [showHistory, setShowHistory] = React.useState(false);
  const [selectedLead, setSelectedLead] = React.useState(null);

  const ActionCell = ({ item }) => (
    <Tooltip title="Follow-up history" arrow>
      <Box
        size="small"
        className="icon-circle icon-primary"
        onClick={() => {
          setSelectedLead(item);
          setShowHistory(true);
        }}
      >
        <FaEye size={16} />
      </Box>
    </Tooltip>
  );

  const columnDefs = React.useMemo(() => [

    {
      headerName: "ACTION",
      field: "action",
      width: 120,
      cellRenderer: (params) => <ActionCell item={params.data} />,
      suppressSizeToFit: true,
    },
    { headerName: "LEAD NO", field: "id", width: 120 },
    { headerName: "NAME", field: "name", minWidth: 180 },
    { headerName: "MOBILE NO. ", field: "phone", minWidth: 180, cellRenderer: (params) => <TooltipCell value={params.value} />, },
    { headerName: "LOOKING FOR?", field: "interest", minWidth: 160 },
    { headerName: "EMAIL", field: "email", minWidth: 200 },
    { headerName: "SOURCE NAME", field: "source", minWidth: 160 },
  ], []);

  const rowData = React.useMemo(() => {
    return data.map(item => ({
      ...item,
      statushistory: buildHistory(item.leadEnagagements, "status"),
      remarkhistory: buildHistory(item.leadEnagagements, "remarks"),
      id: item.id || "-",
      name: item.name || "-",
      phone: item.phone || "-",
      interest: item.interest || "-",
      email: item.email || "-",
      source: item.source || "-",
    }));
  }, [data]);

  return (
    <div className="grid-wrapper">
      <GridPagination
        columnDefs={columnDefs}
        rowData={rowData}
        totalItems={totalItems}
        pageSize={pageSize}
        currentPage={currentPage}
        paginationMode="server"
        onPageChange={onPageChange}
        onPageSizeChange={onPageSizeChange}
      />
      <FollowUpModal
        open={showHistory}
        lead={selectedLead}
        onClose={() => setShowHistory(false)}
      />

    </div>
  );
};

export default UndefinedTable;

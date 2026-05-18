import React, { useState } from "react";
import GridPagination from "../../../Constants/GridPagination/index.jsx";
import { Tooltip, Box } from "@mui/material";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { FaEye, FaEdit } from "react-icons/fa";
import { LEAD_TYPE_MAP, STATUS_UI_MAP } from "../../../Constants.jsx";
import TooltipCell from "../../../Constants/TooltipCell/index.jsx";
import { formatDate } from "../../../Constants/Utils";
import { useSession } from "../../../SessionContext";
import PermPhoneMsgIcon from '@mui/icons-material/PermPhoneMsg';
import { STATUS_FILTERS, StatusWithCount } from "../Utills/StatusWithCount.jsx";
import FollowUpModal from "../Utills/FollowUpModal.jsx";
import "../../../Constants/Icons/index.css";
import { getBudgetLabelFromNumber } from "../../../Constants.jsx";
// EnquiriesTable builds the column definitions internally and renders GridPagination
const EnquiriesTable = ({
  // New API
  rowData = [],
  pageSize,
  totalItems = 0,
  paginationMode = "client",
  currentPage = 0,
  onPageChange,
  gridConfig,
  onGridReady,
  handleOnGridReady,
  isLoading = false,
  // Backward compatibility with parent passing `data` and `loading`
  data,
  loading,
  // Action handlers
  handleEdit,
  handleFollowupClick,
}) => {
  const [selectedVisit, setSelectedVisit] = useState(null);
  const { id: userId, name: userName, authenticated } = useSession() || {};
  const formatDateTime = (value) => {
    if (!value) return "-";
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleString();
  };

  const normalizeStatus = (status) => {
    if (!status) return "";
    const key = status.toUpperCase().replace(/_/g, " ").trim();
    return STATUS_UI_MAP[key] || status;
  };

  const normalizeType = (type) => {
    if (!type) return "";
    return LEAD_TYPE_MAP[type.toUpperCase()] || type;
  };


  const getLatestEngagement = (engagements = []) => {
    if (!Array.isArray(engagements) || engagements.length === 0) return null;
    return [...engagements].sort(
      (a, b) =>
        new Date(b.lastUpdatedDate || b.assignedDate || b.nextFollowUpDate || 0) -
        new Date(a.lastUpdatedDate || a.assignedDate || a.nextFollowUpDate || 0)
    )[0];
  };

  const ActionCell = ({ item, index }) => (
    <div className="action-cell">
      <Tooltip title="Edit">
        <Box
          size="small"
          className="icon-circle icon-primary"
          onClick={() => handleEdit && handleEdit(item, index)}
        >
          <FaEdit sx={{ fontSize: "18px" }} />
        </Box>
      </Tooltip>
      <Tooltip title="Followup">
        <Box
          size="small"
          className="icon-circle icon-primary"
          onClick={() => handleFollowupClick && handleFollowupClick(item, index)}
        >
          <PermPhoneMsgIcon sx={{ fontSize: "18px" }} />
        </Box>
      </Tooltip>
      <Tooltip title="WhatsApp">
        <Box
          size="small"
          className="icon-circle icon-primary"
          onClick={() => {
            const phoneRaw = item?.phone ?? item?.mobile ?? item?.mobileNo;
            const phone = String(phoneRaw || "").replace(/\D/g, "");
            const message = encodeURIComponent("Hello, I’m contacting you regarding your Visit.");
            if (phone) window.open(`https://wa.me/${phone}?text=${message}`, "_blank");
          }}
        >
          <WhatsAppIcon sx={{ fontSize: "18px" }} />
        </Box>
      </Tooltip>
      <Tooltip title="View Enquiry Followup History">
        <Box
          size="small"
          className="icon-circle icon-primary"
          onClick={() => setSelectedVisit(item)}
        >
          <FaEye size={16} />
        </Box>
      </Tooltip>
    </div>
  );

  const enquiryColumnDefs = [
    {
      headerName: "ACTIONS",
      field: "actions",
      width: 180,
      cellRenderer: (params) => {
        const idx = params?.rowIndex ?? 0;
        return <ActionCell item={params?.data} index={idx} />;
      },
    },
    {
      headerName: "TIMESTAMP",
      field: "lastUpdatedDate",
      width: 180,
      valueFormatter: (p) => formatDate(p.value),
    },
    { headerName: "VISIT NO.", field: "id", width: 120 },
    { headerName: "LEAD ID", field: "leadId", width: 90 },
    { headerName: "NAME", field: "name", width: 180 },
    { headerName: "MOBILE NO.", field: "mobileWhatsapp", width: 260 },
    {
      headerName: "VISIT TYPE",
      width: 110,
      valueGetter: (p) => {
        const engagements =
          p.data?.enquiryEnagagements || p.data?.enquiryEngagements || [];
        const latest = getLatestEngagement(engagements);
        return latest?.type ? normalizeType(latest.type) : "-";
      },
    },
    {
      headerName: "LAST FOLLOW UP",
      width: 160,
      valueGetter: (p) => {
        const engagements =
          p.data?.enquiryEnagagements || p.data?.enquiryEngagements || [];
        const latest = getLatestEngagement(engagements);
        return latest?.lastUpdatedDate
          ? formatDate(latest.lastUpdatedDate)
          : "-";
      },
    },
    {
      headerName: "STATUS",
      width: 180,
      valueGetter: (p) => {
        const engagements =
          p.data?.enquiryEnagagements || p.data?.enquiryEngagements || [];
        const latest = getLatestEngagement(engagements);
        return latest?.status || p.data?.status || "-";
      },
      cellRenderer: (p) => {
        const engagements = p.data?.enquiryEnagagements || p.data?.enquiryEngagements || [];
        return (
          <StatusWithCount
            status={p.value || p.data?.status}
            engagements={engagements}
            normalizeStatus={normalizeStatus}
            statusFilters={STATUS_FILTERS}
          />
        );
      },
    },
    { headerName: "REMARK", field: "remarks", width: 160, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "NEXT FOLLOW UP", field: "nextFollowUpDate", width: 160 },
    { headerName: "REVISIT SCHEDULED ", field: "revisitScheduled", width: 180 },
    { headerName: "SOURCE NAME", field: "source", width: 140 },
    { headerName: "EMAIL", field: "email", width: 200 },
    { headerName: "ADDRESS", field: "address", width: 220, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "OCCUPATION", field: "occupation", width: 200, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "COMPANY", field: "company", width: 160, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "LOOKING FOR ?", field: "interest", width: 140 },
     {
  headerName: "Budget",
  width: 140,
  valueGetter: (p) => {
    return getBudgetLabelFromNumber(p.data?.budgetInLakh);
  },
},
    { headerName: "PURCHASE PERIOD", field: "intendedPurchasePeriod", width: 160 },
  ];

  const effectiveRowData = (
    Array.isArray(rowData) && rowData.length > 0
      ? rowData
      : Array.isArray(data)
        ? data
        : []
  ).map(item => {
    // mobileno/whatsapp no:
    const phone = item.phone || item.mobile || item.mobileNo || "-";
    const whatsapp = item.whatsapp || "-";
    const mobileWhatsapp = phone && whatsapp ? `${phone} / ${whatsapp}` : phone || whatsapp || "-";

    const engagements =
      item.enquiryEnagagements || item.enquiryEngagements || [];
    const latest = getLatestEngagement(engagements);
    const rawNextFollowUp =
      item.nextFollowUpDate || latest?.nextFollowUpDate || null;
    const rawRevisitScheduled =
      item.visitScheduledDate ||
      item.revisitScheduled ||
      item.nextVisitScheduledDate ||
      latest?.visitScheduledDate ||
      latest?.nextVisitScheduledDate ||
      null;
    return {
      ...item,
      mobileWhatsapp,
      lastUpdatedDate: item.lastUpdatedDate || null,
      nextFollowUpDate: rawNextFollowUp
        ? formatDate(rawNextFollowUp)
        : "-",
      revisitScheduled: rawRevisitScheduled
        ? formatDate(rawRevisitScheduled)
        : "-",
    };
  });
  const effectiveTotalItems = totalItems || effectiveRowData.length;
  const effectiveLoading = typeof isLoading === "boolean" ? isLoading : !!loading;
  return (
    <>
      <div className="grid-wrapper">
        <GridPagination
          columnDefs={enquiryColumnDefs}
          rowData={effectiveRowData}
          pageSize={pageSize}
          paginationMode={paginationMode}
          currentPage={currentPage}
          totalItems={effectiveTotalItems}
          gridConfig={gridConfig}
          onGridReady={onGridReady}
          handleOnGridReady={handleOnGridReady}
          isLoading={effectiveLoading}
          onPageChange={onPageChange}
        />
      </div>


      <FollowUpModal
        open={!!selectedVisit}
        lead={selectedVisit}
        onClose={() => setSelectedVisit(null)}
      />
    </>
  );
};

export default EnquiriesTable;
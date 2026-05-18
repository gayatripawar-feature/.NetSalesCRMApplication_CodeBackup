import React, { useState } from "react";
import GridPagination from "../../../Constants/GridPagination/index.jsx";
import { Tooltip, Box } from "@mui/material";
import { IconButton } from '@mui/material';
import { FaEye } from "react-icons/fa";
import { useSession } from "../../../SessionContext";
import ReactivateLostVisits from "../EnquiriesTables/AddEditEnquiries/ReactivateLostVisits.jsx";
import { MdReplay } from "react-icons/md";
import FollowUpModal from "../Utills/FollowUpModal.jsx";
import TooltipCell from "../../../Constants/TooltipCell/index.jsx";
import { visitManagerApprovalAPI, reactivateVisitAPI } from "../../../BaseCommunication/action.jsx";
import { FaCheck, FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import "../../../Constants/Icons/index.css";
const ActionCell = ({ item, onViewHistory, onRefresh, onReactivate }) => {
  const { id: userId } = useSession() || {};
  const status = (item.reactivationStatus || "Pending").toUpperCase();
  const isPending = status === "PENDING";
  const isApproved = status === "APPROVED";
  const isRejected = status === "REJECTED";

  const handleApprove = async () => {
    try {
      if (!item.reactivationId) {
        toast.error("Cannot approve: no reactivation request found");
        return;
      }
      await visitManagerApprovalAPI(item.id, item.reactivationId,
        {
          enquiryId: item.id,
          id: item.reactivationId,
          activationStatus: "APPROVED",
          approvedBy: userId,
          approvedDate: new Date().toISOString(),
          remarks: ""
        }
      );
      toast.success("Visit Request approved!");
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error("Approval failed");
    }
  };

  const handleReject = async () => {
    try {
      if (!item.reactivationId) return;
      await visitManagerApprovalAPI(item.id, item.reactivationId,
        {
          activationStatus: "REJECTED",
          approvedBy: userId,
          approvedDate: new Date().toISOString(),
          remarks: ""
        }
      );

      toast.success("Visit Request rejected!");
      if (onRefresh) onRefresh();
    } catch (err) {
      toast.error("Rejection failed");
    }
  };

  return (
    <Box className="icon-group">
      {/* View */}
      <Tooltip title="View Followup history" arrow>
        <Box
          size="small"
          className="icon-circle icon-primary"
          onClick={() => onViewHistory(item)}
        >
          <FaEye size={16} />
        </Box>
      </Tooltip>

      {/* Pending icon */}
      {isPending && (
        <Tooltip title="Pending" arrow>
          <Box className="icon-circle icon-pending">
            <Box className="triangle-icon" />
          </Box>
        </Tooltip>
      )}

      {/* Approve button */}
      {isPending && (
        <Tooltip title="Approve" arrow>
          <Box
            className="icon-circle icon-approve"
            onClick={handleApprove}
          >
            <FaCheck size={12} />
          </Box>
        </Tooltip>
      )}

      {/* Reject button */}
      {isPending && (
        <Tooltip title="Reject" arrow>
          <Box
            className="icon-circle icon-reject"
            onClick={handleReject}
          >
            <FaTimes size={12} />
          </Box>
        </Tooltip>
      )}
      {/* Reactivate only when Approved */}
      {isApproved && (
        <Tooltip title="Reactivate Enquiry">
          <Box
            size="small"
            className="icon-circle icon-primary"
            onClick={() => onReactivate(item)}
          >
            <MdReplay size={16} />
          </Box>
        </Tooltip>
      )}
    </Box>
  );
};

const LostEnquiriesTable = ({
  data = [],
  pageSize = 5,
  totalItems,
  paginationMode = "server",
  currentPage = 0,
  onPageChange,
  gridConfig,
  onGridReady,
  handleOnGridReady,
  isLoading = false,
}) => {
  const { id: userId, name: userName } = useSession() || {};
  const [open, setOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [sendForApproval, setSendForApproval] = useState(false);
  const [message, setMessage] = useState("");
  const [historyOpen, setHistoryOpen] = useState(false);
  const [historyItems, setHistoryItems] = useState([]);
  const [historyEnquiryTitle, setHistoryEnquiryTitle] = useState("");
  const [reactivateErrors, setReactivateErrors] = useState({});


  const viewEnqFollowUpHistory = (enquiry) => {
    if (!enquiry) return;
    setSelectedRow(enquiry);
    const engagements =
      enquiry.enquiryEnagagements ||
      enquiry.enquiryEngagements ||
      [];
    const sorted = [...engagements].sort(
      (a, b) =>
        new Date(
          b.lastUpdatedDate ||
          b.assignedDate ||
          b.nextFollowUpDate ||
          0
        ) -
        new Date(
          a.lastUpdatedDate ||
          a.assignedDate ||
          a.nextFollowUpDate ||
          0
        )
    );
    const items = sorted.map((e, idx) => ({
      key: e.id || idx,
      status: e.status || "-",
      type: e.type || "-",
      remarks: e.remarks || "-",
      nextFollowUp: e.nextFollowUpDate || "-",
      visitScheduled: e.visitScheduledDate || "-",
      updatedOn: e.lastUpdatedDate || e.assignedDate || "-",
      updatedBy: e.updatedBy || "-",
    }));
    setHistoryEnquiryTitle(
      `${enquiry.name || "VISIT"} (ID - ${enquiry.id})`
    );
    setHistoryItems(items);
    setHistoryOpen(true);
  };
  const columnDefs = [
    {
      headerName: "ACTION",
      field: "action",
      width: 180,
      cellRenderer: (params) => (
        <ActionCell
          item={params.data}
          onViewHistory={viewEnqFollowUpHistory}
          onReactivate={handleReactivateClick}
          onRefresh={onPageChange}
        />
      ),
    },
    { headerName: "VISIT NO.", field: "id", width: 120 },
    { headerName: "LEAD ID", field: "leadId", width: 120 },
    { headerName: "NAME", field: "name", width: 180 },
    { headerName: "MOBILE NO.", field: "phone", width: 140, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "EMAIL", field: "email", width: 200 },
    { headerName: "ADDRESS", field: "address", width: 200 },
    { headerName: "OCCUPATION", field: "occupation", width: 160, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "COMPANY", field: "company", width: 160, cellRenderer: (params) => <TooltipCell value={params.value} /> },
    { headerName: "LOOKING FOR ?", field: "interest", width: 140 },
    { headerName: "BUDGET (L)", field: "budgetInLakh", width: 140 },
    { headerName: "PURCHASE PERIOD", field: "intendedPurchasePeriod", width: 180 },
  ];

  const rowData = React.useMemo(() => {
    return data.map(item => ({
      ...item,
      reactivationStatus: item.reactivationStatus || "Pending",
      reactivationId: item.reactivationId,

    }));
  }, [data]);
  const total = typeof totalItems === "number" ? totalItems : data.length;

  const handleReactivateClick = (row) => {
    setSelectedRow(row);
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setSelectedRow(null);
    setSendForApproval(false);
    setMessage("");
  };

  const handleSubmit = async (enquiryId) => {
    try {
      if (!selectedRow?.reactivationId) {
        toast.error("Reactivation ID missing");
        return;
      }
      const payload = {
        enquiryId: enquiryId,
        id: selectedRow.reactivationId,
        activationStatus: "APPROVED",
        requestedBy: userId,
        approvedBy: userId,
      };
      await reactivateVisitAPI(enquiryId, selectedRow.reactivationId, payload);
      toast.success("Visit Reactivated successfully!");
      handleClose();
      if (onPageChange) onPageChange();
    } catch (err) {
      console.error(err);
      toast.error("Reactivation failed");
    }
  };
  return (
    <>
      <div className="grid-wrapper">
        <GridPagination
          columnDefs={columnDefs}
          rowData={rowData}
          pageSize={pageSize}
          paginationMode={paginationMode}
          currentPage={currentPage}
          totalItems={total}
          gridConfig={gridConfig}
          onGridReady={onGridReady}
          handleOnGridReady={handleOnGridReady}
          isLoading={isLoading}
          onPageChange={onPageChange}
        />
      </div>
      {/* Follow-up modal */}
      <FollowUpModal
        open={historyOpen}
        lead={selectedRow}
        onClose={() => setHistoryOpen(false)}
      />
      <ReactivateLostVisits
        open={open}
        selectedRow={selectedRow}
        errors={reactivateErrors}
        onClose={handleClose}
        onSubmit={handleSubmit}
      />

    </>
  );
};

export default LostEnquiriesTable;

import React, { useState, useEffect } from "react";
import { useSession } from "../../../SessionContext";
import GridPagination from "../../../Constants/GridPagination/index.jsx";
import { IconButton, Tooltip, Box } from "@mui/material";
import FollowUpModal from "../Utills/FollowUpModal";
import { formatDate, resolveUserName } from "../../../Constants/Utils/index.jsx";
import { MdReplay } from "react-icons/md";
import ReactivateForm from "./ReactivateLostLeads.jsx";
import TooltipCell from "../../../Constants/TooltipCell";
import { reactivateLead, managerApproval } from "../LeadsFollowupApi/HelperApi.jsx";
import { FaEye, FaCheck, FaTimes } from "react-icons/fa";
import { toast, ToastContainer } from 'react-toastify';
import "../../../Constants/Icons/index.css";
const LostLeadsTable = ({
    data = [],
    totalItems,
    pageSize,
    currentPage,
    onPageChange,
    onPageSizeChange,
    isLoading = false,
    setShowFollowUpForm,
    setSelectedLead,
    selectedLead,
    showFollowUpForm,
    refreshLeads,
}) => {
    const [tableData, setTableData] = useState(data || []);
    const [showHistory, setShowHistory] = useState(false);
    const { id: userId, name: userName, authenticated } = useSession() || {};
    const [showReactivateForm, setShowReactivateForm] = useState(false);
    const [reactivateErrors, setReactivateErrors] = useState({});

    useEffect(() => {
        setTableData(data || []);
    }, [data]);



    const ActionCell = ({ item }) => {
        // const status = (item.activation_status || "").toUpperCase();
        const status = (item.activation_status || "Pending").toUpperCase();
        const isPending = status === "PENDING";
        const isApproved = status === "APPROVED";
        const isRejected = status === "REJECTED";

        const handleApprove = async () => {
            try {
                if (!item.reactivationId) {
                    toast.error("Cannot approve: Reactivation ID missing");
                    return;
                }
                const response = await managerApproval(item.id, item.reactivationId, {
                    activationStatus: "APPROVED",
                    approvedBy: userId,
                    approvedDate: new Date().toISOString(),
                    remarks: ""
                });
                toast.success("Request approved!", { position: "top-right", autoClose: 3000 });
                // Remove the approved row locally so it disappears from Lost Leads immediately
                setTableData(prev => prev.filter(row => row.reactivationId !== item.reactivationId));
                // If parent provided a refresh callback, call it to re-fetch server data
                if (typeof refreshLeads === 'function') refreshLeads();
                onPageChange(currentPage);
            } catch (error) {
                console.error("Approve failed:", error);
                toast.error("Approval failed: " + (error.message || ""), { position: "top-right", autoClose: 3000 });
            }
        };

        const handleReject = async () => {
            try {
                if (!item.reactivationId) {
                    toast.error("Cannot reject: Reactivation ID missing");
                    return;
                }
                const response = await managerApproval(item.id, item.reactivationId, {
                    activationStatus: "REJECTED",
                    approvedBy: userId,
                    approvedDate: new Date().toISOString(),
                    remarks: ""
                });
                // Update UI locally
                setTableData(prev =>
                    prev.map(row =>
                        row.reactivationId === item.reactivationId
                            ? { ...row, activation_status: "Rejected", reactivationStatus: "Rejected" }
                            : row
                    )
                );
                toast.success("Request rejected!", { position: "top-right", autoClose: 3000 });
            } catch (error) {
                console.error("Reject failed:", error);
                toast.error("Rejection failed: " + (error.message || ""), {
                    position: "top-right",
                    autoClose: 3000
                });
            }
        };
        return (
            <Box sx={{ display: "flex", gap: 1, pt: 1, alignItems: "center" }}>
                {/* View Followup history  */}
                <Tooltip title="View Followup history" arrow>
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

                {/* Pending Icon - only when Pending */}
                {isPending && (
                    <Tooltip title="Pending " arrow>
                        <Box
                            className="icon-circle icon-pending">
                            <Box className="triangle-icon" />
                        </Box>
                    </Tooltip>
                )}
                {/* Approved Tick - always */}
                {isPending && (
                    <Tooltip title="Approve" arrow>
                        <Box
                            className="icon-circle icon-approve"
                            onClick={handleApprove}
                        >
                            <FaCheck size={12}/>
                        </Box>
                    </Tooltip>
                )}
                {/* Rejected Cross - always */}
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

                {/* Reactivate button - only for Approved */}
                {isApproved && (
                    <Tooltip title="Reactivate Lead" arrow>
                        <Box
                            size="small"
                            className="icon-circle icon-primary"
                            onClick={() => {
                                setSelectedLead(item);
                                setShowReactivateForm(true);
                            }}
                        >
                            <MdReplay size={16} />
                        </Box>
                    </Tooltip>
                )}
            </Box>
        );
    };

    const columnDefs = [
        {
            headerName: "ACTION",
            field: "action",
            width: 180,
            cellRenderer: (params) => <ActionCell item={params.data} />,
        },
        {
            headerName: "TIMESTAMP",
            field: "lastUpdatedDate",
            width: 170,
            valueFormatter: (p) => formatDate(p.value),
        },
        { headerName: "LEAD NO.", field: "id", width: 100 },
        { headerName: "NAME", field: "name", width: 180 },
        { headerName: "MOBILE NO.", field: "phone", width: 130, cellRenderer: (params) => <TooltipCell value={params.value} />, },
        { headerName: "EMAIL", field: "email", width: 200 },
        { headerName: "LOOKING FOR ?", field: "interest", width: 140 },
        { headerName: "SOURCE NAME", field: "source", width: 140 },
        { headerName: "STATUS", field: "status", width: 160 },
        { headerName: "REMARK", field: "remarks", width: 200, cellRenderer: (params) => <TooltipCell value={params.value} />, },
    ];


    const total = typeof totalItems === "number" ? totalItems : tableData.length;
    const rowData = React.useMemo(() => {
        return tableData.map(item => {
            const engagements = item.leadEnagagements || [];
            // Sort descending by assignedDate to pick the latest
            const latest = [...engagements].sort(
                (a, b) => new Date(b.assignedDate) - new Date(a.assignedDate)
            )[0] || {};
            return {
                ...item,
                status: latest.status || "-",
                remarks: latest.remarks || "-",
                assignedToName: resolveUserName(latest.assignedTo || ""),
                lastUpdatedDate: formatDate(
                    latest.lastUpdatedDate || item.lastUpdatedDate
                ),
                activation_status: item.reactivationStatus || "Pending",
                reactivationId: item.reactivationId,
                onEdit: (lead) => {
                    if (setSelectedLead) setSelectedLead(lead);
                    if (setShowFollowUpForm) setShowFollowUpForm(true);
                },
            };
        });

    }, [tableData, setSelectedLead, setShowFollowUpForm]);


    return (
        <>
            <div className="grid-wrapper">
                <GridPagination
                    columnDefs={columnDefs}
                    rowData={rowData}
                    pageSize={pageSize}
                    currentPage={currentPage}
                    totalItems={totalItems}
                    paginationMode="server"
                    onPageChange={onPageChange}
                    onPageSizeChange={onPageSizeChange}
                    isLoading={isLoading}
                />
            </div>

            <FollowUpModal
                open={showHistory}
                lead={selectedLead}
                onClose={() => setShowHistory(false)}
            />
            <ReactivateForm
                selectedRow={selectedLead}
                open={showReactivateForm}
                handleClose={() => {
                    setShowReactivateForm(false);
                    setSelectedLead(null);
                }}

                handleConfirm={async (leadId) => {
                    try {
                        if (!userId) {
                            toast.error("User session not loaded. Cannot reactivate lead.");
                            return;
                        }
                        if (!selectedLead?.reactivationId) {
                            toast.error("Reactivation ID is missing. Cannot proceed.");
                            return;
                        }
                        const payload = {
                            LeadId: leadId,
                            ReactivationId: selectedLead.reactivationId,
                            ActivationStatus: "Approved",
                            RequestedBy: userId,
                            ApprovedBy: userId
                        };
                        const data = await reactivateLead(leadId, selectedLead.reactivationId, payload);
                        if (data) {
                            setShowReactivateForm(false);
                            setSelectedLead(null);
                            toast.success("Lead reactivated successfully!", { position: "top-right" });
                        }
                    } catch (error) {
                        console.error("Reactivation failed:", error);
                        toast.error("Reactivation failed: " + (error.message || ""), { position: "top-right" });
                    }
                }}
            />
        </>
    );
};

export default LostLeadsTable;

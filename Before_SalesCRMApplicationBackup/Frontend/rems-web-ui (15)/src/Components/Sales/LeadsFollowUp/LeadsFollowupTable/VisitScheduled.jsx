import React, { useState } from "react";
import { Tooltip, IconButton, Box } from "@mui/material";
import { FaEye, } from "react-icons/fa";
import Constants from "../../../Constants";
import { useSession } from "../../../SessionContext";
import GridPagination from "../../../Constants/GridPagination";
//import { formatDate } from "../LeadsFollowupApi/leadUtils";
import FollowUpModal from "../Utills/FollowUpModal";
import { createEnquiryFromLead } from "../LeadsFollowupApi/HelperApi"
import FollowupEditForm from "../LeadsFollowupTable/FollowupEditForm";
import PermPhoneMsgIcon from '@mui/icons-material/PermPhoneMsg';
import { toast } from 'react-toastify';
import { saveLeadEngagement } from '../LeadsFollowupApi/HelperApi';
import { resolveUserName, toUtcDateString } from "../../../Constants/Utils/index";
import { statusToApi } from "../../../Constants";
import { INITIAL_FOLLOWUP_ERRORS, validateFollowupField, validateFollowupForm, isFollowupFormValid } from '../Utills/FollowUpValidators';
import TooltipCell from "../../../Constants/TooltipCell";
import { formatDate } from "../../../Constants/Utils/index";

const VisitScheduled = (
    {
        data = [],
        currentPage = 1,
        pageSize = 10,
        totalItems = 0,
        onPageChange = () => { },
        onPageSizeChange = () => { },
        handleEditClick = () => { },
        refreshLeads,

    }) => {
    const { id: userId, name: userName, authenticated } = useSession() || {};
    const [showHistory, setShowHistory] = useState(false);
    const [selectedLead, setSelectedLead] = useState(null);
    const [showRescheduleModal, setShowRescheduleModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [editOpen, setEditOpen] = useState(false);
    const [editFormData, setEditFormData] = useState(null);
    const [visitDoneModalOpen, setVisitDoneModalOpen] = useState(false);
    const [formErrors, setFormErrors] = useState(INITIAL_FOLLOWUP_ERRORS);

    const handleReschedulefollowup = (lead) => {
        // Followed same logic as Pending tab:
        // prefill only main form fields; keep status/dates blank until user selects status.
        setEditingItem(lead);
        const engagements = lead?.leadEngagements || lead?.leadEnagagements || [];
        const latestEng = engagements.length
            ? engagements.slice().sort((a, b) => (b?.id || 0) - (a?.id || 0))[0]
            : null;
        setEditFormData({
            id: lead?.id || latestEng?.leadId || "",
            leadId: lead?.leadId || lead?.id || latestEng?.leadId || "",
            name: lead?.name || "",
            // Only prefill id and name :
            remark: "",
            leadType: "",
            // Keep status empty on open so only the "main form" shows by default.
            status: "",
            nextFollowUpDate: "",
            visitScheduledDate: "",
        });
        setEditOpen(true);
    };



    const handleFieldChange = (field, value) => {
        setEditFormData(prev => ({
            ...prev,
            [field]: value,
        }));

        setFormErrors(prev => ({
            ...prev,
            [field]: validateFollowupField(
                field,
                value,
                field === "status" ? value : prev.status
            ),
        }));
    };
    const ActionCell = ({ item }) => (
        <div className="action-cell">
            <Tooltip title="Reschedule Followup" arrow>
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => handleReschedulefollowup(item)}
                >
                   <PermPhoneMsgIcon fontSize="small" />
                </Box>
            </Tooltip>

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
        </div>
    );

    const handleSave = async () => {
        const errors = validateFollowupForm(editFormData);
        setFormErrors(errors);
        if (!isFollowupFormValid(errors)) {
            return;
        }
        try {
            console.log("Saving follow-up with data from form:", editFormData);
            const leadId = editFormData.leadId || editFormData.id;
            const payload = {
                id: editFormData.id,
                leadId: editFormData.leadId || editFormData.id,
                status: statusToApi[editFormData.status] || "ASSIGNED",
                type: editFormData.leadType.trim().toUpperCase(),
                remarks: editFormData.remark?.trim() || "",
                nextFollowUpDate: toUtcDateString(editFormData.nextFollowUpDate),
                visitScheduledDate: toUtcDateString(editFormData.visitScheduledDate),
                assignedTo: userId,
                assignedBy: userId,
                assignedDate: new Date().toISOString(),
                updatedBy: userName,
                lastUpdatedDate: new Date().toISOString()
            };

            await saveLeadEngagement(leadId, payload);
            if (typeof refreshLeads === "function") {
                await refreshLeads();
            }

            if (editFormData.status === "Visit Done") {
                const enquiryPayload = {
                    id: editingItem?.id ?? editFormData.id,
                    leadId: editingItem?.leadId || editingItem?.id || editFormData.leadId || editFormData.id,
                    name: editingItem?.name ?? editFormData.name,
                    phone: editingItem?.phone || editingItem?.mobileNo || "",
                    whatsapp: editingItem?.whatsapp || "",
                    email: editingItem?.email || "",
                    address: editingItem?.address || "",
                    occupation: editingItem?.occupation || "N/A",
                    company: editingItem?.company,
                    interest: editingItem?.interest || "",
                    budgetInLakh: editingItem?.budgetInLakh || 0,
                    intendedPurchasePeriodMonths: editingItem?.intendedPurchasePeriodMonths || 0,
                    lastSiteVisit: new Date().toISOString(),
                    source: editingItem?.source || "N/A",
                    remarks: editFormData.remark || "",
                    intendedPurchasePeriod: editingItem?.intendedPurchasePeriod || "",
                    purchaseReason: editingItem?.purchaseReason || "",
                    status: "Visit Done",
                    salesEngagement: {
                        assignedTo: userName || "",
                        assignedBy: userName || "",
                        assignedDate: new Date().toISOString(),
                        nextFollowUp: new Date().toISOString(),
                        enquiryId: editFormData.id,
                        status: "Active",
                        remarks: "Auto-created from Visit Done lead",
                    },
                };

                try {
                    await createEnquiryFromLead(enquiryPayload);
                } catch (error) {
                    console.error("Enquiry API failed:", error.message);
                    toast.error(error.message || "Failed to add lead");
                }
            }
            toast.success("Follow-up updated successfully!", { position: "top-right", autoClose: 3000 });
            setEditOpen(false);
            setEditFormData(null);

        } catch (error) {
            console.error("Error updating follow-up:", error);
            toast.error("Failed to update follow-up", { position: "top-right", autoClose: 3000 });
        }
    };

    const columnDefs = React.useMemo(() => [
        {
            headerName: "ACTION",
            field: "action",
            width: 110,
            cellRenderer: (params) => <ActionCell item={params.data} />,
            suppressSizeToFit: true,
        },
        { headerName: "TIMESTAMP", field: "lastUpdatedDate", width: 180, valueFormatter: (p) => formatDate(p.value) },
        { headerName: "LEAD NO.", field: "id", width: 120 },
        { headerName: "NAME", field: "name", minWidth: 160 },
        { headerName: "MOBILE NO.", field: "phone", minWidth: 160, cellRenderer: (params) => <TooltipCell value={params.value} />, },
        { headerName: "LOOKING FOR?", field: "interest", minWidth: 140 },
        { headerName: "EMAIL", field: "email", minWidth: 200 },
        { headerName: "SOURCE NAME", field: "source", minWidth: 160 },
        { headerName: "ADDRESS", field: "address", minWidth: 180, cellRenderer: (params) => <TooltipCell value={params.value} />, },

    ], [userId, userName]);


    const rowData = React.useMemo(() => {
        return data.map(item => ({
            ...item,
            lastUpdatedDate: formatDate(item.lastUpdatedDate) || "-",
            id: item.id || "-",
            name: item.name || "-",
            phone: item.phone || item.mobileNo || "-",
            interest: item.interest || "-",
            email: item.email || "-",
            source: item.source || "-",
            address: item.address || "-",
            assignedToName: resolveUserName(
                item.leadEnagagements?.length > 0
                    ? item.leadEnagagements[0].assignedTo
                    : ""
            )
        }));
    }, [data, userId, userName]);


    return (
        <>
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
            </div>
            <FollowUpModal
                open={showHistory}
                lead={selectedLead}
                onClose={() => setShowHistory(false)}
            />

            <FollowupEditForm
                open={editOpen}
                editFormData={editFormData}
                setEditFormData={setEditFormData}
                errors={formErrors}
                onFieldChange={handleFieldChange}
                setVisitDoneModalOpen={setVisitDoneModalOpen}
                onCancel={() => {
                    setEditOpen(false);
                    setEditFormData(null);
                }}
                onSave={handleSave}
            />


        </>
    );
};

export default VisitScheduled;

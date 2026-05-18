import React, { useState } from 'react';
import { Tooltip, IconButton, Modal as MuiModal, Box } from '@mui/material';
import { FaEye, FaWhatsapp } from 'react-icons/fa';
import Constants from '../../../Constants';
import { toast, ToastContainer } from 'react-toastify';
import GridPagination from '../../../Constants/GridPagination';
import { useSession } from '../../../SessionContext';
import FollowupEditForm from './FollowupEditForm';
import { statusToApi } from '../../../Constants';
import { toUtcDateString, resolveUserName, formatDateForTables, formatDateTime, normalizeLeadType, normalizeStatus } from "../../../Constants/Utils/index";
import { saveLeadEngagement } from '../LeadsFollowupApi/HelperApi';
import { createEnquiryFromLead } from '../LeadsFollowupApi/HelperApi';
import PermPhoneMsgIcon from '@mui/icons-material/PermPhoneMsg';
import TooltipCell from '../../../Constants/TooltipCell';
import FollowUpModal from '../Utills/FollowUpModal';
import { INITIAL_FOLLOWUP_ERRORS, validateFollowupField, validateFollowupForm, isFollowupFormValid } from '../Utills/FollowUpValidators';
import "../../../Constants/Icons/index.css";
const PendingFollowuptable = ({
    data,
    onSelectLead,
    currentPage,
    pageSize,
    totalRecords,
    onPageChange,
    refreshLeads,
}) => {

    const [editingItem, setEditingItem] = useState(null);    //the lead currently edited
    const [selectedItem, setSelectedItem] = useState(null);  //grid row selection (future use / row highlight)
    const { id: userId, name: userName } = useSession() || {};  //logged-in user info to assign follow ups.

    // Follow up Form Data:
    const [editFormData, setEditFormData] = useState({
        id: '',
        name: '',
        remark: '',
        leadType: '',
        status: '',
        nextFollowUpDate: '',
        visitScheduledDate: '',
    });
    // FOLLOW UP edit & history popup:
    const [modalOpen, setModalOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [historyLeadTitle, setHistoryLeadTitle] = useState("");
    const [historyItems, setHistoryItems] = useState([]);
    const [visitDoneModalOpen, setVisitDoneModalOpen] = useState(false);
    // Form errors:
    const [formErrors, setFormErrors] = useState(INITIAL_FOLLOWUP_ERRORS);

    // History of lead:
    const [historyLead, setHistoryLead] = useState(null);

    const [visitDoneData, setVisitDoneData] = useState({
        occupation: "",
        interestedIn: "",
    });

    const handleEditClick = (firm) => {
        if (!firm) {
            console.warn("No firm data passed to handleEditClick");
            return;
        }
        setEditingItem(firm);
        // Extract engagement info safely
        const engagements = firm.leadEngagements || firm.leadEnagagements || [];
        const latestEng = engagements.length ? engagements.slice().sort((a, b) => b.id - a.id)[0] : null;
        setEditFormData({
            id: firm.id || latestEng?.leadId || "",
            name: firm.name || "",
            remark: "",
            leadType: "",
            status: "",
            nextFollowUpDate: "",
            visitScheduledDate: "",
        });
        onSelectLead(firm);
        setModalOpen(true);
    };

    const handleSelectItem = (item) => {
        setSelectedItem(item);
    };

    const handleModalClose = () => {
        setModalOpen(false);
        setEditingItem(null);
        setFormErrors(INITIAL_FOLLOWUP_ERRORS);
    };

    const handleSave = async () => {
        const errors = validateFollowupForm(editFormData);
        setFormErrors(errors);
        if (!isFollowupFormValid(errors)) {
            return; // stop submit → inline errors will show
        }
        try {
            //console.log("Saving follow-up with data from form:", editFormData);
            const leadId = editFormData.id || editingItem?.id;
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
            const updatedLead = await saveLeadEngagement(leadId, payload);
            await refreshLeads();
            if (editFormData.status === "Visit Done") {
                const enquiryPayload = {
                    id: editingItem?.id,
                    leadId: editingItem?.leadId || editingItem?.id,
                    name: editingItem?.name,
                    phone: editingItem?.phone,
                    whatsapp: editingItem?.whatsapp,
                    email: editingItem?.email,
                    address: editingItem?.address,
                    occupation: visitDoneData?.occupation || editingItem?.occupation || "N/A",
                    company: editingItem?.company,
                    interest: visitDoneData?.interestedIn || editingItem?.interest || "",
                    budgetInLakh: editingItem?.budgetInLakh || 0,
                    intendedPurchasePeriodMonths: editingItem?.intendedPurchasePeriodMonths || 0,
                    lastSiteVisit: new Date().toISOString(),
                    source: editingItem?.source || "N/A",
                    remarks: editFormData.remark || editingItem?.remarks || "",
                    intendedPurchasePeriod: editingItem?.intendedPurchasePeriod || "",
                    purchaseReason: editingItem?.purchaseReason || "",
                    status: "Visit Done",
                    salesEngagement: {
                        assignedTo: userName || "",
                        assignedBy: userName || "",
                        assignedDate: new Date().toISOString(),
                        nextFollowUp: new Date().toISOString(),
                        enquiryId: editingItem?.id,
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
            toast.success("Follow-up updated successfully!", {
                position: "top-right",
                autoClose: 3000,
            });
            setModalOpen(false);
        } catch (error) {
            console.error(" Error updating follow-up:", error);
            toast.error("Failed to update follow-up", {
                position: "top-right",
                autoClose: 3000,
            });
        } finally {
        }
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
                field === "status" ? value : editFormData.status
            ),
        }));
    };




    const filteredLeads = data.filter(
        (lead) => lead.status?.toUpperCase() !== "VISIT_SCHEDULED"
    );


    const viewFollowUpHistory = (lead) => {
        if (!lead) {
            console.warn("No lead data passed to viewFollowUpHistory");
            return;
        }
        // Extract follow-up engagements
        const engagements = (lead.leadEngagements || lead.leadEnagagements || []).slice();
        // Sort engagements by latest activity
        const sorted = engagements.sort(
            (a, b) => new Date(b.lastUpdatedDate || b.assignedDate || b.nextFollowUpDate || 0) -
                new Date(a.lastUpdatedDate || a.assignedDate || a.nextFollowUpDate || 0)
        );
        const items = sorted.map((engagement, idx) => ({
            key: engagement.id || idx,
            status: normalizeStatus(engagement.status) || "-",
            type: normalizeLeadType(engagement.type || ""),
            remarks: engagement.remarks || "-",
            nextFollowUp: formatDateTime(engagement.nextFollowUpDate),
            visitScheduled: formatDateTime(engagement.visitScheduledDate),
            updatedOn: formatDateTime(engagement.lastUpdatedDate || engagement.assignedDate),
            updatedBy: resolveUserName(engagement.updatedBy || engagement.assignedBy),

        }));
        const leadLabel = lead.name || lead.leadNo || "Lead";
        const leadIdLabel = lead.id ? ` (Lead - ${lead.id})` : "";
        setHistoryLeadTitle(`${leadLabel}${leadIdLabel}`);
        setHistoryItems(items);
        setHistoryLead(lead);
        setHistoryOpen(true);
    }

    const ActionCell = ({ item }) => (
        <div className="icon-group">
            <Tooltip title="Add Followup" arrow>
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => handleEditClick(item)}
                >
                    <PermPhoneMsgIcon fontSize="small" />
                </Box>
            </Tooltip>
            <Tooltip title="WhatsApp" arrow>
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => {
                        const phone = String(item?.phone || item?.mobileNo || "").replace(/\D/g, "");
                        if (phone) window.open(`https://wa.me/${phone}`, "_blank");
                    }}
                >
                    <FaWhatsapp size={16} />
                </Box>
            </Tooltip>
            <Tooltip title="Follow-up history" arrow>
                <Box
                    size="small"
                    className="icon-circle icon-primary"
                    onClick={() => viewFollowUpHistory(item)}
                >
                    <FaEye size={16} />
                </Box>
            </Tooltip>
        </div>
    );

    const columnDefs = React.useMemo(() => [
        {
            headerName: 'ACTION',
            field: 'action',
            width: 140,
            cellRenderer: (params) => <ActionCell item={params.data} />,
            suppressSizeToFit: true,
        },
        { headerName: 'LEAD NO', field: 'leadNo', sortable: true, filter: true, width: 120 },
        { headerName: 'NAME', field: 'name', sortable: true, filter: true },
        { headerName: 'MOBILE NO.', field: 'phone', sortable: true, width: 220, cellRenderer: (params) => <TooltipCell value={params.value} />, },
        { headerName: 'EMAIL', field: 'email', sortable: true },
        { headerName: 'LAST FOLLOW UP', field: 'lastFollowUp', sortable: true },
        { headerName: 'NEXT FOLLOW UP', field: 'nextFollowUp', sortable: true },
        { headerName: 'STATUS', field: 'status', sortable: true },

        {
            headerName: 'REMARK',
            field: 'remark',
            sortable: false,
            width: 220,
            cellRenderer: (params) => (
                <TooltipCell value={params.value} />
            ),
        }
        ,
        { headerName: 'LOOKING FOR?', field: 'interest', sortable: true, width: 130 },
        { headerName: 'SOURCE NAME', field: 'source', sortable: true, width: 170 },
    ], []);

    const gridRowData = filteredLeads.map((lead) => {
        const engagements = lead.leadEnagagements || lead.leadEngagements || [];
        const sortedEng = engagements.slice().sort((a, b) =>
            new Date(a.assignedDate || a.lastUpdatedDate) - new Date(b.assignedDate || b.lastUpdatedDate)
        );
        const latestEng = sortedEng[sortedEng.length - 1] || {};
        const lastEng = sortedEng.length > 1 ? sortedEng[sortedEng.length - 2] : {};
        return {
            ...lead,
            leadNo: lead.id ? `Lead - ${lead.id}` : '-',
            name: lead.name || '-',
            phone: lead.phone || lead.mobileNo || '-',
            email: lead.email || '-',
            lastFollowUp: latestEng.lastUpdatedDate ? formatDateForTables(latestEng.lastUpdatedDate) : '-',
            nextFollowUp: latestEng.nextFollowUpDate || latestEng.visitScheduledDate ? formatDateForTables(latestEng.nextFollowUpDate || latestEng.visitScheduledDate) : '-',
            status: normalizeStatus(latestEng.status || lead.status || '-'),
            remark: latestEng.remarks || lead.remarks || '-',
            interest: lead.interest || '-',
            source: lead.source || '-',
        };
    });

    const handleGridCellClick = (params) => {
        const target = params?.event?.target;
        const action = target?.dataset?.action;
        if (action === 'call') {
            handleEditClick(params.data);
            return;
        }
        if (action === 'whatsapp') {
            const phone = params.data?.phone || '';
            window.open(`https://wa.me/${phone}`, '_blank');
            return;
        }

        handleSelectItem(params.data);
    };
    return (

        <>
             <div className="grid-wrapper">
                <GridPagination
                    columnDefs={columnDefs}
                    rowData={gridRowData}
                    pageSize={pageSize}
                    currentPage={currentPage}
                    totalItems={totalRecords}
                    paginationMode="server"
                    onPageChange={onPageChange}
                    onCellClicked={handleGridCellClick}
                />
            </div>


            <FollowupEditForm
                open={modalOpen}
                editFormData={editFormData}
                setEditFormData={setEditFormData}
                errors={formErrors}
                onFieldChange={handleFieldChange}
                onSave={handleSave}
                onCancel={handleModalClose}
                setVisitDoneModalOpen={setVisitDoneModalOpen}
            />

            <FollowUpModal
                open={historyOpen}
                lead={historyLead}
                onClose={() => setHistoryOpen(false)}
            />

            <ToastContainer />
        </>
    );
};

export default PendingFollowuptable;



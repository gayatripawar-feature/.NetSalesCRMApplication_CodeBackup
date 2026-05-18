import React, { useState, useCallback } from "react";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { useTheme } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import InputFormCreator from "../../../Constants/InputFormCreator";
import CloseIcon from "@mui/icons-material/Close";
import { toast } from "react-toastify";
import { useSession } from "../../../SessionContext";
import LeadsTable from "../LeadsTable.jsx";
import Modal from "../../../Constants/Modal";
import Button from "../../../Constants/Button";
import { SourceNames } from "../../../Constants.jsx";
import { fetchLeadById, updateLeadById, assignLeadToUser } from "../../Lead/API/LeadsApi.jsx";
import { validateLeadField, validateLeadForm, isLeadFormValid } from "../Utills/LeadValidators.jsx";
import {SOURCE_NAME} from "../../../Constants";

const NewLeads = ({
    // new api
    rowData = [],
    page,
    pageSize,
    totalItems = 0,
    onPageChange,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    isLoading = false,
    data,
    loading,
    handleDelete,
    fetchLeadsData,
    setInventoryData,
    loadLeads,
    salesExecutives,
}) => {
    const [editMode, setEditMode] = useState(false);
    const [editedLead, setEditedLead] = useState(null);
    const [assignedTo, setAssignedTo] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [emailError, setEmailError] = useState(false);
    const [emailHelperText, setEmailHelperText] = useState("");
    const theme = useTheme();
    const fullScreen = useMediaQuery(theme.breakpoints.down('md'));
    const [mobileError, setMobileError] = useState(false);
    const [mobileHelperText, setMobileHelperText] = useState("");
    const [selectedLead, setSelectedLead] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [leadToDelete, setLeadToDelete] = useState(null);
    const [nameError, setNameError] = useState(false);
    const [nameHelperText, setNameHelperText] = useState("");
    const { id: userId, name: userName, authenticated } = useSession() || {};
    const session = useSession();

    const [editErrors, setEditErrors] = useState({
        name: "",
        interest: "",
        source: "",
    });
    const validateField = useCallback((field) => {
        let error = "";
        switch (field) {
            case "name":
                error = validateLeadField("name", editedLead?.name || "");
                setNameError(!!error);
                setNameHelperText(error);
                break;
            case "mobile":
                error = validateLeadField("phone", editedLead?.phone || "");
                setMobileError(!!error);
                setMobileHelperText(error);
                break;
            case "email":
                error = validateLeadField("email", editedLead?.email || "");
                setEmailError(!!error);
                setEmailHelperText(error);
                break;
            case "partnerMobile":
                error = validateLeadField("partnerMobile", editedLead?.partnerMobile || "", editedLead?.source);
                setMobileError(!!error); // reuse mobileError for partnerMobile
                setMobileHelperText(error);
                break;
            default:
                break;
        }
    }, [editedLead]);


    const handleCloseModal = async () => {
        // Handle Assign
        if (!editMode && assignedTo && selectedLead) {
            //  Call API to save assignment
            try {
                //  find the selected user by name before making the API call
                const selectedUser = salesExecutives.find(u => u.name === assignedTo);
                
                await assignLeadToUser(selectedLead.id, {
                    assignedTo: selectedUser?.id,
                    assignedBy: session.id,
                    leadId: selectedLead.id,
                });
                if (typeof loadLeads === 'function') {
                    await loadLeads(page, pageSize);
                } else {
                    const latestData = await fetchLeadsData(currentPage + 1, pageSize); // fallback
                    // const latestData = await fetchLeadsData(page + 1, pageSize);
                    setInventoryData(latestData.pagedRecords || []);
                }
                const wasAssignedBefore =
                    Array.isArray(selectedLead?.leadEnagagements) &&
                    selectedLead.leadEnagagements.length > 0;
                toast.success(
                    wasAssignedBefore
                        ? "Lead reassigned successfully!"
                        : "Lead assigned successfully!"
                );
                setModalOpen(false);
            } catch (error) {
                console.error("API assign error:", error);
                toast.error(`Failed to assign lead. ${error.message}`);
            }
            return;
        }
        if (editMode && editedLead) {
            // Validate the entire lead
            const validationErrors = validateLeadForm({
                name: editedLead.name || "",
                phone: editedLead.phone || "",
                email: editedLead.email || "",
                lookingFor: editedLead.interest || "",
                sourceName: editedLead.source || "",
                partnerMobile: editedLead.source === SOURCE_NAME.CHANNEL_PARTNER ? (editedLead.partnerMobile || "") : "",
                referenceName: editedLead.source === SOURCE_NAME.REFERENCES ? (editedLead.referenceName || "") : "",
                otherSource: editedLead.source === SOURCE_NAME.OTHER ? (editedLead.otherSource || "") : "",
            });
            setEditErrors({
                name: validationErrors.name || "",
                interest: validationErrors.interest || "",
                source: validationErrors.sourceName || "",
                phone: validationErrors.phone || "",
                email: validationErrors.email || "",
                partnerMobile: validationErrors.partnerMobile || "",
            });
            if (!isLeadFormValid(validationErrors)) {
                toast.error("Please fill all required fields");
                return;
            }
            try {
                let updatedSourceDetails = "";
                if (editedLead.source === SOURCE_NAME.CHANNEL_PARTNER) {
                    updatedSourceDetails = [editedLead.firmName, editedLead.personName, editedLead.partnerMobile]
                        .filter(Boolean)
                        .join(";");
                } else if (editedLead.source === SOURCE_NAME.REFERENCES) {
                    updatedSourceDetails = editedLead.referenceName || "";
                } else if (editedLead.source === SOURCE_NAME.OTHER) {
                    updatedSourceDetails = editedLead.otherSource || "";
                } else {
                    // For all other sources, clear sourceDetails
                    updatedSourceDetails = "";
                }

                const updatedLead = await updateLeadById(editedLead.id, {
                    ...editedLead,
                    sourceDetails: updatedSourceDetails,
                    updatedBy: userId,
                });
                // //  Update UI with latest backend data
                setInventoryData(prev =>
                    prev.map(item => item.id === updatedLead?.data?.id ? updatedLead?.data : item)
                );
                toast.success("Lead updated successfully!");
                //  Refresh parent managed page so we get correct client slice
                if (typeof loadLeads === 'function') {
                    await loadLeads(page, pageSize);
                }
                setEditMode(false);
                setEditedLead(null);
                setModalOpen(false);
            } catch (error) {
                console.error("API update error:", error);
                toast.error(`Failed to update lead. ${error.message}`);
            }
        }
        setModalOpen(false);
        setAssignedTo("");
        setSelectedLead(null);
    };

    // Pagination and loading logic :
    const effectiveRowData =
        Array.isArray(rowData) && rowData.length > 0
            ? rowData
            : Array.isArray(data)
                ? data
                : [];
    const effectiveTotalItems = totalItems || effectiveRowData.length;
    const effectiveLoading =
        typeof isLoading === "boolean" ? isLoading : !!loading;
    // Handlers :
    const resetModalState = useCallback(() => {
        setModalOpen(false);
        setEditMode(false);
        setEditedLead(null);
        setAssignedTo("");
        setSelectedLead(null);
    }, []);

    const handleAssignClick = async (item) => {
        setModalOpen(true);
        setSelectedLead(item);
        setEditMode(false);
        try {
            const leadDetails = await fetchLeadById(item.id);
            const engagements = leadDetails?.data?.leadEnagagements || [];
            if (engagements.length > 0) {
                const latestEngagement = [...engagements].sort(
                    (a, b) => new Date(b.assignedDate) - new Date(a.assignedDate)
                )[0];
                const user = salesExecutives.find(
                    u => u.id === latestEngagement.assignedTo
                );
                setAssignedTo(user?.name || "");
            } else {
                setAssignedTo("");
            }
        } catch (err) {
            console.error(err);
            setAssignedTo("");
        }
    };

    const handleEditClick = async (item) => {
        try {
            setEditMode(true);
            const result = await fetchLeadById(item.id);
            const leadData = result?.data;
            
            // Parse sourceDetails for special sources
            let firmName = "", personName = "", partnerMobile = "", referenceName = "", otherSource = "";
            if (leadData.source === SOURCE_NAME.CHANNEL_PARTNER) {
                [firmName, personName, partnerMobile] = (leadData.sourceDetails || "").split(";").map(s => s.trim());
            } else if (leadData.source === SOURCE_NAME.REFERENCES) {
                referenceName = leadData.sourceDetails || "";
            } else if (leadData.source === SOURCE_NAME.OTHER) {
                otherSource = leadData.sourceDetails || "";
            }
            setEditedLead({ ...leadData, firmName, personName, partnerMobile, referenceName, otherSource });
            setModalOpen(true);
        } catch (err) {
            console.error(err);
            toast.error("Failed to load lead details.");
        }
    };
    const handleDeleteClick = (item) => {
        setLeadToDelete(item);
        setDeleteConfirmOpen(true);
    };
    const confirmDelete = async () => {
        if (!leadToDelete) return;
        const success = await handleDelete(leadToDelete.id);
        if (success) {
            toast.success("Lead deleted successfully!");
            await loadLeads(page, pageSize);
        }
        setDeleteConfirmOpen(false);
        setLeadToDelete(null);
    };
    const form = {
        input: [
            ...(editMode
                ? [
                    {
                        type: "input",
                        label: "Name",
                        value: editedLead?.name || "",
                        onChange: (e) => setEditedLead({ ...editedLead, name: e.target.value }),
                        onBlur: () => validateField("name"),    // ✅ use reusable validator here
                        errorMsg: nameError ? nameHelperText : "",
                        required: "*",
                    },
                    {
                        type: "number",
                        label: "Mobile",
                        value: editedLead?.phone || "",
                        onChange: (e) => setEditedLead({ ...editedLead, phone: e.target.value }),
                        errorMsg: mobileError ? mobileHelperText : "",
                        onBlur: () => validateField("mobile"),
                        required: "*",
                    },
                    {
                        type: "input",
                        label: "Email",
                        value: editedLead?.email || "",
                        onChange: (e) => setEditedLead({ ...editedLead, email: e.target.value }),
                        errorMsg: emailError ? emailHelperText : "",
                        onBlur: () => validateField("email"),
                    },

                    {
                        type: "input",
                        name: "interest",
                        label: "Looking For",
                        value: editedLead?.interest || "",
                        onChange: (e) => setEditedLead({ ...editedLead, interest: e.target.value }),
                        errorMsg: editErrors.interest,
                        required: "*",
                    },


                    {
                        type: "dropdown",
                        name: "source",
                        label: "Source Name",
                        list: SourceNames,
                        value: editedLead?.source || "",
                        defaultActive: SourceNames.findIndex(
                            (s) => s.value === editedLead?.source
                        ),
                        onChange: (v) =>
                            setEditedLead({ ...editedLead, source: v.value ?? v }),
                        errorMsg: editErrors.source,
                        required: "*",
                    },

                    {
                        type: "input",
                        label: "Location",
                        value: editedLead?.address || "",
                        onChange: (e) => setEditedLead({ ...editedLead, address: e.target.value }),
                    },

                    // Conditional fields
                    ...(editedLead?.source === SOURCE_NAME.CHANNEL_PARTNER
                        ? [
                            { type: "input", label: "Firm Name", value: editedLead?.firmName || "", onChange: e => setEditedLead({ ...editedLead, firmName: e.target.value }) },
                            { type: "input", label: "Person Name", value: editedLead?.personName || "", onChange: e => setEditedLead({ ...editedLead, personName: e.target.value }) },
                            { type: "number", label: "Partner Mobile", value: editedLead?.partnerMobile || "", onChange: e => setEditedLead({ ...editedLead, partnerMobile: e.target.value }), errorMsg: editErrors.partnerMobile || ""},
                        ]
                        : []),

                    ...(editedLead?.source === SOURCE_NAME.REFERENCES
                        ? [{ type: "input", label: "Reference Name", value: editedLead?.referenceName || "", onChange: e => setEditedLead({ ...editedLead, referenceName: e.target.value }) }]
                        : []),

                    ...(editedLead?.source === SOURCE_NAME.OTHER
                        ? [{ type: "input", label: "Other Source", value: editedLead?.otherSource || "", onChange: e => setEditedLead({ ...editedLead, otherSource: e.target.value }) }]
                        : []),
                ]
                : [
                    // Assign Lead dropdown when not editing
                    {
                        type: "dropdown",
                        label: "Assign To",
                        list: salesExecutives.map((user) => user.name),
                        value: assignedTo,
                        defaultActive: salesExecutives.findIndex(
                            user => user.name === assignedTo
                        ),
                        onChange: (v) => setAssignedTo(v.value ?? v),
                        required: "*",
                    },
                ]),
        ],
        button: [
            {
                type: "primary",
                label: "Cancel",
                onClick: () => {
                    setModalOpen(false);
                    setEditMode(false);
                    setEditedLead(null);
                    setAssignedTo("");
                },
            },
            {
                type: "secondary",
                label: editMode ? "Update" : "Assign",
                onClick: handleCloseModal,
                disabled: editMode ? nameError || emailError || mobileError : !assignedTo,
            },
        ],
    };
    return (
        <>
            <LeadsTable
                rowData={effectiveRowData}
                page={page}
                pageSize={pageSize}
                totalItems={totalItems}
                isLoading={effectiveLoading}
                gridConfig={gridConfig}
                onGridReady={onGridReady}
                handleOnGridReady={handleOnGridReady}
                onPageChange={onPageChange}
                onEdit={handleEditClick}
                onAssign={handleAssignClick}
                onDelete={handleDeleteClick}
            />
            <Dialog
                open={modalOpen}
                onClose={(event, reason) => {
                    if (reason === "backdropClick" || reason === "escapeKeyDown")
                        resetModalState();
                }}
                fullWidth
                maxWidth="sm"
                fullScreen={fullScreen}
            >
                <DialogTitle className="dialog-title"  >
                    {editMode ? "Edit Lead Details" : "Assign Lead To"}
                    <IconButton
                        onClick={resetModalState}
                        className="dialog-close-btn"
                        size="small"
                    >
                        <CloseIcon />
                    </IconButton>
                </DialogTitle>
                <DialogContent className="responsive-form">
                    <InputFormCreator form={form} />
                </DialogContent>
                <DialogActions />
            </Dialog>

            {/* delete leads */}
            <Modal
                isOpen={deleteConfirmOpen}
                headerOverride
                header={< h6 > Confirm Delete ?</h6 >}
                footerOverride
                modalClass=""
                footer={
                    < div className="controls" >
                        <Button
                            title="Cancel"
                            type="default"
                            onclick={() => setDeleteConfirmOpen(false)}
                        />
                        <Button
                            title="Delete"
                            type="secondary"
                            onclick={confirmDelete}
                        />
                    </div >
                }
            >
                Are you sure you want to delete the Lead ? {" "} < br />
                <strong>Lead Id : {leadToDelete?.id}</strong><br />
                <strong>Name : {leadToDelete?.name}</strong>
            </Modal>
        </>
    );
};
export default NewLeads;

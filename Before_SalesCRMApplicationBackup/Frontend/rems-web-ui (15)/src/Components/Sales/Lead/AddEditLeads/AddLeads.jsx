import React, { useState, useEffect } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import { CircularProgress, Box } from "@mui/material";
import InputFormCreator from "../../../Constants/InputFormCreator";
import { toast } from "react-toastify";
import CloseIcon from '@mui/icons-material/Close';
import { IconButton } from '@mui/material';
import { getLeadsAPI } from "../../../BaseCommunication/action";
import { salesIdToNameMap } from "../../../Constants.jsx";
import { useSession } from "../../../SessionContext";
import Loader from "../../../Constants/Loader";
import { SourceNames } from "../../../Constants.jsx";
import { createEnquiryAPI, saveLeadEngagementAPI, updateLeadByIdAPI } from "../../../BaseCommunication/action";
import { getChannelPartnerFirm } from "../API/LeadsApi.jsx";
import {SOURCE_NAME} from "../../../Constants";

const AddLeads = ({ open, onClose, isMobile = false, createLead, inventoryData, handleLeadCreated }) => {

    const INITIAL_FORM_DATA = {
        name: "",
        phone: "",
        email: "",
        location: "",
        sourceName: "",
        lookingFor: "",
        firmName: "",
        personName: "",
        partnerMobile: "",
        referenceName: "",
        otherSource: "",
        sourceDetails: "",
    };

    const [formData, setFormData] = useState(INITIAL_FORM_DATA);
    const [leadOptions, setLeadOptions] = useState([]);
    const [existingLeadId, setExistingLeadId] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoadingLeads, setIsLoadingLeads] = useState(false);
    const [firms, setFirms] = useState([]);
    const [executives, setExecutives] = useState([]);
    const { id: userId, name: userName, authenticated } = useSession() || {};

    useEffect(() => {
        const fetchLeadsForName = async () => {
            setIsLoadingLeads(true);
            try {
                const response = await getLeadsAPI(1, 200000, "", "");
                const data = response.data || {};
                const allLeads = Array.isArray(data) ? data : data.pagedRecords || [];
                const options = allLeads.map(lead => ({
                    label: lead.name,
                    value: lead.id,
                    phone: lead.phone,
                    email: lead.email,
                    location: lead.address,
                    lookingFor: lead.interest,
                    sourceName: lead.source,
                    sourceDetails: lead.sourceDetails,
                    firmName: lead.firmName || "",
                    personName: lead.personName || "",
                    assignedTo:
                        Array.isArray(lead.leadEnagagements) && lead.leadEnagagements.length > 0
                            ? lead.leadEnagagements
                                .filter(e => e.status === "ASSIGNED" && e.assignedTo)
                                .sort((a, b) => new Date(b.lastUpdatedDate) - new Date(a.lastUpdatedDate))[0]
                                ?.assignedTo || ""
                            : ""
                }));
                setLeadOptions(options);
            } catch (err) {
                console.error("Failed to fetch leads for name search", err);
            } finally {
                setIsLoadingLeads(false);
            }
        };

        fetchLeadsForName();
    }, []);

    const INITIAL_ERRORS = {
        name: "",
        phone: "",
        email: "",
        assignedTo: "",
        personName: "",
        partnerMobile: "",
    };
    const [errors, setErrors] = useState(INITIAL_ERRORS);
    const validators = {
        name: (v) => (/\d/.test(v) ? "Name should not contain digits" : ""),
        phone: (v) => (v.length === 10 ? "" : "Mobile must be 10 digits"),
        email: (v) =>
            v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)
                ? "Invalid email address"
                : "",
    };
    const handleChange = (field, validator) => (e) => {
        let value = e.target.value;
        //  handling for mobile
        if (field === "phone" || field === "partnerMobile") {
            value = value.replace(/\D/g, "");
            if (value.length > 10) return;
            // Trigger search when phone reaches 10 digits
            // For both "Lead visit" and "Walk in"
            if (value.length === 10 && formData.sourceName !== SOURCE_NAME.WALK_IN) {
                searchLeadByPhone(value);
            } else {
                // Clear existing lead if user modifies phone
                setExistingLeadId(null);
            }
        }
        setFormData(prev => ({
            ...prev,
            [field]: value,
        }));

        // Clear error for this field as user corrects it
        setErrors(prev => ({
            ...prev,
            [field]: "",
        }));

        if (validator) {
            setErrors(prev => ({
                ...prev,
                [field]: validator(value),
            }));
        }
    };


    const resetForm = () => {
        setFormData(INITIAL_FORM_DATA);
        setErrors(INITIAL_ERRORS);
        setExistingLeadId(null);
    };

    // Search for existing lead by phone number
    const searchLeadByPhone = async (phoneNumber) => {
        if (!phoneNumber || phoneNumber.length !== 10) return;
        setIsSearching(true);
        try {
            const response = await getLeadsAPI(1, 200000, "", "");
            let data = response.data || {};
            const allLeads = Array.isArray(data) ? data : data.pagedRecords || [];
            const matchedLead = allLeads.find(
                (lead) => String(lead.phone) === String(phoneNumber)
            );
            if (matchedLead) {
                // Pre-fill form with existing lead data
                setFormData(prev => ({
                    ...prev,
                    name: matchedLead.name || "",
                    phone: String(matchedLead.phone) || "",
                    email: matchedLead.email || "",
                    location: matchedLead.address || "",
                    lookingFor: matchedLead.interest || "",
                    sourceName: matchedLead.source || "",
                    sourceDetails: matchedLead.sourceDetails || "",
                    firmName: matchedLead.firmName || "",
                    personName: matchedLead.personName || "",
                    partnerMobile: matchedLead.partnerMobile || "",
                    referenceName: matchedLead.referenceName || "",
                    otherSource: matchedLead.otherSource || "",
                }));
                setExistingLeadId(matchedLead.id);
                toast.info(`Lead already exists: ${matchedLead.name}`, { autoClose: 2000 });
            } else {
                setExistingLeadId(null);
            }
        } catch (error) {
            console.error("Error searching leads:", error);
            toast.error("Failed to search existing leads");
        } finally {
            setIsSearching(false);
        }
    };
    const validateOnSubmit = () => {
        let newErrors = {};
        if (!formData.name || !formData.name.trim()) {
            newErrors.name = "Name is required";
        } else {
            newErrors.name = validators.name(formData.name);
        }
        if (!formData.phone) {
            newErrors.phone = "Mobile number is required";
        } else {
            newErrors.phone = validators.phone(formData.phone);
        }
        if (!formData.lookingFor) {
            newErrors.lookingFor = "Please select what you are looking for";
        }
        if (!formData.sourceName) {
            newErrors.sourceName = "Please select source name";
        }else{
            newErrors.sourceName = "";
        }
        // Validate Channel Partner fields
        if (formData.sourceName === SOURCE_NAME.CHANNEL_PARTNER) {
            if (!formData.firmName || !formData.firmName.trim()) {
                newErrors.firmName = "Firm name is required";
            }
        }
        // Validate assignedTo for Walk in and Lead visit
        if ((formData.sourceName === SOURCE_NAME.WALK_IN) && !formData.assignedTo) {
            newErrors.assignedTo = "Please assign to a sales executive";
        }
        if (formData.email) {
            newErrors.email = validators.email(formData.email);
        }

        setErrors(prev => ({ ...prev, ...newErrors }));
        // return true if any error exists
        return Object.values(newErrors).some(err => err);
    };


    //  SUBMIT 
    const handleSubmit = async () => {
        const hasErrors = validateOnSubmit();
        //  Prevent submission if validation has errors
        if (hasErrors) {
            return;
        }
        setIsSubmitting(true);
        //  Prepare source details
        let sourceDetails = "";
        if (formData.sourceName === SOURCE_NAME.CHANNEL_PARTNER) {
            sourceDetails = `${formData.firmName || ""}; ${formData.personName || ""}; ${formData.partnerMobile || ""}`;
        } else if (formData.sourceName === SOURCE_NAME.REFERENCES) {
            sourceDetails = formData.referenceName || "";
        } else if (formData.sourceName === SOURCE_NAME.OTHER) {
            sourceDetails = formData.otherSource || "";
        }
        const isWalkIn = formData.sourceName === SOURCE_NAME.WALK_IN;
        // Get assignedTo ID from name
        const assignedToId = formData.assignedTo
            ? salesIdToNameMap.find(u => u.name === formData.assignedTo)?.id || ""
            : "";

        //  Construct payload
        const leadPayload = {
            Name: formData.name,
            phone: Number(formData.phone),
            Email: formData.email,
            Address: formData.location,
            Interest: formData.lookingFor,
            Source: formData.sourceName,
            sourceDetails,
            UpdatedBy: userId,
            firmName: formData.firmName || "",
            personName: formData.personName || "",
            partnerMobile: formData.partnerMobile || "",
            referenceName: formData.referenceName || "",
            otherSource: formData.otherSource || "",
            // NOT FOR WALK-IN ,for lead visit only
            ...(isWalkIn && {
                assignedTo: assignedToId,
            }),
        };

        try {
            if (isWalkIn) {
                // Use existing lead if it exists, otherwise create new
                const result = await createLead(leadPayload);
                const leadResponse = result.data; // Handle different response structures
                const leadId =

                    leadResponse?.id ||
                    leadResponse?.data?.id ||
                    leadResponse;
                if (leadId) {
                    // Create Enquiry / walkin lead
                    const enquiryPayload = {
                        leadId: leadId ? Number(leadId) : 0,
                        name: formData.name || "",
                        phone: formData.phone ? parseInt(formData.phone) : 0,
                        whatsapp: formData.phone ? parseInt(formData.phone) : 0, // optional 
                        email: formData.email || "",
                        address: formData.location || "",
                        occupation: "",
                        company: "",
                        interest: formData.lookingFor || "",
                        budgetInLakh: 0,
                        intendedPurchasePeriod: "",
                        purchaseReason: "",
                        lastSiteVisit: new Date().toISOString(),
                        source: formData.sourceName || "",
                        remarks: "Walk-in visit",
                        status: "ViSIT_DONE",
                    };

                    await createEnquiryAPI(enquiryPayload);

                    //  Create Engagement (optional, same as before)
                    const engagementPayload = {
                        assignedTo: assignedToId || "",
                        assignedBy: formData.assignedBy || "",
                        assignedDate: new Date().toISOString(),
                        leadId: Number(leadId),
                        type: "HOT",
                        status: "VISITED",
                        visitScheduledDate: new Date().toISOString(),
                        remarks: `Walk-in visit on ${new Date().toLocaleDateString()}`,
                        lastUpdatedDate: new Date().toISOString(),
                        UpdatedBy: userId,
                    };

                    await saveLeadEngagementAPI(leadId, engagementPayload);
                }
                toast.success("Walk-in lead created successfully!", {
                    position: "top-right",
                    autoClose: 3000,
                });
            } else {
                // Lead visit flow (existing logic)
                if (existingLeadId) {
                    const editLeadPayload = {
                        id: existingLeadId,
                        name: formData.name,
                        phone: Number(formData.phone),
                        email: formData.email || "",
                        address: formData.location || "",
                        interest: formData.lookingFor || "",
                        source: formData.sourceName || "",
                        sourceDetails: sourceDetails || "",
                        updatedBy: userId
                    };
                    await updateLeadByIdAPI(existingLeadId, editLeadPayload);
                    toast.success("Lead updated successfully!", {
                        position: "top-right",
                        autoClose: 3000,
                    });
                } else {
                    await createLead(leadPayload);
                    toast.success("Lead submitted successfully!", {
                        position: "top-right",
                        autoClose: 3000,
                    });
                }
            }
            // Refresh leads list
            await handleLeadCreated();
            resetForm();
            onClose();
        } catch (error) {
            console.error("Submission error:", error);
            toast.error("Failed to submit. Please try again.", {
                position: "top-right",
                autoClose: 3000,
            });
        } finally {
            setIsSubmitting(false);
        }

    };

    const handleFieldChange = (field) => (e) => {
        const value = e?.target?.value ?? e;
        setFormData(prev => ({ ...prev, [field]: value }));
        // Clear error for this field as user corrects it
        setErrors(prev => ({ ...prev, [field]: "" }));
    };

    //  FORM CONFIG 
    const form = {
        input: [

            {
                type: "input",
                label: "Name",
                value: formData.name,
                class: "half-width",
                onChange: handleChange("name", validators.name),
                errorMsg: errors.name,
                required: "*",

            },

            {
                type: "dropdown",
                label: "You Are Looking For?",
                list: ["1 BHK", "2 BHK", "3 BHK", "Other"],
                class: "half-width",
                key: `lookingFor-${formData.lookingFor}`,
                defaultActive: ["1 BHK", "2 BHK", "3 BHK", "Other"].indexOf(formData.lookingFor),
                onChange: (v) => handleFieldChange("lookingFor")(v.value ?? v),
                errorMsg: errors.lookingFor,
                required: "*",


            },

            {
                type: "number",
                label: "Mobile No.",
                value: formData.phone,
                class: "half-width",
                onChange: handleChange("phone", validators.phone),
                errorMsg: errors.phone,
                required: "*",

            },


            {
                type: "input",
                label: "Email",
                value: formData.email,
                class: "half-width",
                onChange: handleChange("email", validators.email),
                errorMsg: errors.email,

            },
            {
                type: "input",
                label: "Location",
                value: formData.location,
                class: "half-width",
                onChange: handleChange("location"),


            },
            {
                type: "dropdown",
                label: "Source Name",
                list: SourceNames,
                class: "half-width",
                key: `source-${formData.sourceName}`,
                defaultActive: SourceNames.indexOf(formData.sourceName),

                onChange: async (selectedOption) => {
                    const value =
                        typeof selectedOption === "string"
                            ? selectedOption
                            : selectedOption?.value ?? selectedOption?.label ?? "";
                    setFormData(prev => ({
                        ...prev,
                        sourceName: value,
                        firmName: "",
                        personName: "",
                        partnerMobile: "",
                        referenceName: "",
                        otherSource: "",
                    }));

                    if (value === SOURCE_NAME.CHANNEL_PARTNER) {
                        try {
                            const res = await getChannelPartnerFirm(0, 50, "", "firmName:asc");
                            setFirms(res?.pagedRecords || []);
                        } catch (err) {
                            console.error("Failed to fetch channel partner firms", err);
                            setFirms([]);
                        }
                        setExecutives([]);
                    } else {
                        setFirms([]);
                        setExecutives([]);
                    }
                    if (value === SOURCE_NAME.WALK_IN) {
                        //show assigned to dropdown and make it required
                        setExistingLeadId(null);
                    }
                },
                errorMsg: errors.sourceName,
                required: "*",
            },
            ...(formData.sourceName === SOURCE_NAME.CHANNEL_PARTNER
                ? [
                    {
                        type: "dropdown",
                        label: "Firm Name",
                        class: "half-width",
                        list: firms.length ? firms.map(f => ({ label: f.firmName, value: f.id })) : [],
                        required: "*",
                        onChange: (v) => {
                            const selectedFirm = firms.find(f => f.id === Number(v.value ?? v));
                            const execList = selectedFirm?.executives || [];
                            setFormData(prev => ({
                                ...prev,
                                firmName: selectedFirm?.firmName || "",
                                personName: "",
                                partnerMobile: ""
                            }));
                            setExecutives(selectedFirm?.executives || []);
                            if (!execList.length) {
                                toast.warning("No executives available for selected firm", {
                                    position: "top-right",
                                    autoClose: 3000,
                                });
                            }
                        },
                    },
                    ...(formData.firmName
                        ? [{
                            type: "dropdown",
                            label: "Executive Name",
                            class: "half-width",
                            list: executives.length ? executives.map(ex => ({ label: ex.executiveName, value: ex.id })) : [],
                            onChange: (v) => {
                                const selectedEx = executives.find(ex => ex.id === Number(v.value ?? v));
                                setFormData(prev => ({
                                    ...prev,
                                    personName: selectedEx?.executiveName || "",
                                    partnerMobile: selectedEx?.phone || ""
                                }));
                            }
                        }]
                        : [])
                ]
                : []),

            ...(formData.sourceName === SOURCE_NAME.REFERENCES
                ? [{
                    type: "input", label: "Reference Name",
                    value: formData.referenceName,
                    class: "half-width",
                    onChange: handleFieldChange("referenceName")

                }]
                : []),

            ...(formData.sourceName === SOURCE_NAME.OTHER
                ? [{ type: "input", label: "Other Source", class: "half-width", value: formData.otherSource, onChange: handleFieldChange("otherSource") }]
                : []),

            ...(formData.sourceName === SOURCE_NAME.WALK_IN
                ? [
                    {
                        type: "dropdown",
                        label: "Assigned To",
                        list: salesIdToNameMap.map(u => u.name),
                        class: "half-width",
                        key: `assigned-${existingLeadId}-${formData.assignedTo}`,
                        defaultActive: salesIdToNameMap.map(u => u.name).indexOf(formData.assignedTo),
                        onChange: (v) => handleFieldChange("assignedTo")(v.value ?? v),
                        required: "*",
                        errorMsg: errors.assignedTo

                    }
                ]
                : [])
        ],
        button: [
            { type: "primary", label: "Cancel", onClick: () => { resetForm(); onClose(); } },
            { type: "secondary", label: "Submit", onClick: handleSubmit },
        ],
    };


    return (
        <Dialog
            open={open}
            onClose={() => { resetForm(); onClose(); }}
            fullWidth
            maxWidth="md"
            fullScreen={isMobile}
        >
            <DialogTitle className="dialog-title">
                Add New Lead
                <IconButton
                    aria-label="close"
                    onClick={() => { resetForm(); onClose(); }}
                    sx={{ color: '#fff' }}
                    size="small"                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent className="responsive-form">
                {isLoadingLeads || isSubmitting ? (
                    <Box display="flex" justifyContent="center" alignItems="center" minHeight="300px">
                        <CircularProgress />
                    </Box>
                ) : (
                    <>
                        {/* {isSearching ? (
                            <Loader />
                        ) : <InputFormCreator form={form} />
                        } */}
                        <InputFormCreator form={form} />
                    </>
                )}
            </DialogContent>
            <DialogActions />
        </Dialog>
    );
};

export default AddLeads;
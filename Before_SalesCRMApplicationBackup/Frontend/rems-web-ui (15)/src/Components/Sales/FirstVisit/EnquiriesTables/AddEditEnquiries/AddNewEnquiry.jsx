import React, { useEffect, useState, useCallback } from "react";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import InputFormCreator from "../../../../Constants/InputFormCreator";
import { toast } from "react-toastify";
import { GET_LEADS, GET_ENQUIRIES } from "../../../../BaseCommunication/constants";
import { getEnquiriesAPI, getLeadsAPI, updateEnquiryAPI, createEnquiryAPI, } from "../../../../BaseCommunication/action";
import { getChannelPartnerFirm } from "../../Api/HelperApi";
import { getBudgetLabelFromNumber } from "../../../../Constants";
// Generic Add New Enquiry dialog wrapper. Parent supplies the form config and handlers.
const AddNewEnquiry = ({
    open,
    onClose,
    onSuccess,
    isMobile = false,
    title,
    initialData = null,
}) => {
    // Local state variables
    const [availableLeads, setAvailableLeads] = useState([]);
    const [leads, setLeads] = useState({ scheduled: [], done: [] });
    const [selectedLeadId, setSelectedLeadId] = useState("");
    const [availableNames, setAvailableNames] = useState([]);
    const [error, setError] = useState("");
    const [name, setName] = useState("");
    const [nameError, setNameError] = useState("");
    const [mobile, setMobile] = useState("");
    const [mobileError, setMobileError] = useState("");
    const [whatsappNo, setWhatsappNo] = useState("");
    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");
    const [availableMobiles, setAvailableMobiles] = useState([]);
    const [address, setAddress] = useState("");
    const [company, setCompany] = useState("");
    const [referenceBySource, setReferenceBySource] = useState("");
    const [nameOfCp, setNameOfCp] = useState("");
    const [remarks, setRemarks] = useState("");
    const [interestedIn, setInterestedIn] = useState("");
    const [budget, setBudget] = useState("");
    const [planningToBuy, setPlanningToBuy] = useState("");
    const [occupation, setOccupation] = useState("");
    const isEdit = !!(initialData && (initialData.id !== undefined && initialData.id !== null));
    const [firms, setFirms] = useState([]);
    const [executives, setExecutives] = useState([]);
    const [selectedCpExecutive, setSelectedCpExecutive] = useState("");
    // Convert a budget label like "45 L - 50 L" or "71L -75 L" to a numeric value (in Lakh)
    const parseBudgetToNumber = (label) => {
        if (label === null || label === undefined) return 0;
        if (typeof label === "number" && Number.isFinite(label)) return label;
        const str = String(label);
        const nums = str.match(/\d+/g);
        if (!nums || nums.length === 0) return 0;
        if (nums.length >= 2) {
            const a = Number(nums[0]);
            const b = Number(nums[1]);
            if (Number.isFinite(a) && Number.isFinite(b)) return Math.round((a + b) / 2);
        }
        const n = Number(nums[0]);
        return Number.isFinite(n) ? n : 0;
    };

    const prefillFormFromEnquiry = (enq) => {
        setName(enq?.name ?? "");
        setMobile(enq?.phone ? String(enq.phone) : "");
        setWhatsappNo(enq?.whatsapp ? String(enq.whatsapp) : "");
        setEmail(enq?.email ?? "");
        setAddress(enq?.address ?? "");
        setCompany(enq?.company ?? "");
        setReferenceBySource(enq?.source ?? "");
        setNameOfCp(enq?.nameOfCp ?? "");
        setRemarks(enq?.remarks ?? "");
        setInterestedIn(enq?.interest ?? "");
        setBudget(enq?.budgetInLakh !== undefined && enq?.budgetInLakh !== null
            ? getBudgetLabelFromNumber(enq.budgetInLakh)
            : "");
        setPlanningToBuy(enq?.intendedPurchasePeriod ?? "");
        setOccupation(enq?.occupation ?? "");
    };
    const resetForm = () => {
        setSelectedLeadId("");
        setError("");
        setName("");
        setNameError("");
        setMobile("");
        setMobileError("");
        setWhatsappNo("");
        setEmail("");
        setEmailError("");
        setAddress("");
        setCompany("");
        setReferenceBySource("");
        setNameOfCp("");
        setRemarks("");
        setInterestedIn("");
        setBudget("");
        setPlanningToBuy("");
        setOccupation("");
    };

    // Fetch leads for dropdown - extracted outside useEffect so it can be called after submission
    const fetchVisitScheduledLeads = useCallback(async () => {
        try {
            // Fetch both leads and enquiries
            const [leadsResponse, enquiriesResponse] = await Promise.all([
                getLeadsAPI(1, 20000),
                getEnquiriesAPI(1, 20000)
            ]);
            // if (!leadsResponse.ok) throw new Error("Failed to fetch leads");
            // if (!enquiriesResponse.ok) throw new Error("Failed to fetch enquiries");
            const rawData = await leadsResponse?.data;
            const enquiriesData = await enquiriesResponse?.data;
            // Ensure we have an array to work with
            const data = Array.isArray(rawData) ? rawData : rawData.pagedRecords || [];
            const enquiries = Array.isArray(enquiriesData) ? enquiriesData : enquiriesData.pagedRecords || [];
            // Get all leadIds that already have enquiries created
            const enquiryLeadIds = new Set(enquiries.map(enq => enq.leadId));

            // Map leads to include LeadNo for dropdown
            const mappedLeads = data.map(lead => ({
                ...lead,
                LeadNo: lead.leadId,
            }));
            // Filter Visit Scheduled leads (for dropdown) based on leadEngagements status
            let visitScheduledLeads = mappedLeads.filter(
                (lead) =>
                    lead.leadEnagagements?.some(e =>
                        e.status?.toLowerCase() === "visit scheduled" ||
                        e.status?.toLowerCase() === "visit_scheduled"
                    )
            );
            // Exclude leads that already have enquiries created (unless in edit mode for current enquiry)
            visitScheduledLeads = visitScheduledLeads.filter(
                (lead) => !enquiryLeadIds.has(lead.id) || (initialData && String(initialData.leadId) === String(lead.id))
            );
            // Filter Visit Done leads (for table) based on leadEngagements status
            const visitDoneLeads = mappedLeads.filter(
                (lead) =>
                    lead.leadEnagagements?.some(e =>
                        e.status?.toLowerCase() === "visit done" ||
                        e.status?.toLowerCase() === "visit_done"
                    )
            );
            setLeads({
                scheduled: visitScheduledLeads,
                done: visitDoneLeads,
            });
            // Prepare dropdown options from scheduled leads as a simple strings array
            let dropdownLeads = visitScheduledLeads.map((l) => ({
                label: `${l.id} - ${l.name ?? ""}`,
                value: String(l.id),
            }));
            // Populate the Names dropdown
            const namesList = visitScheduledLeads.map((l) => ({
                label: l.name ?? "",
                value: l.name ?? "",
            }));
            setAvailableNames(namesList);
            // Populate the Mobiles dropdown
            const mobileList = visitScheduledLeads
                .filter(l => l.phone)
                .map(l => ({
                    label: String(l.phone),
                    value: String(l.phone),
                }));

            setAvailableMobiles(mobileList);

            //  ADD THIS ONLY FOR EDIT PREFILL
            if (initialData?.leadId) {
                const exists = dropdownLeads.some(
                    (l) => String(l.value) === String(initialData.leadId)
                );
                if (!exists) {
                    dropdownLeads.unshift({
                        label: String(initialData.leadId),
                        value: String(initialData.leadId),
                    });
                }
            }
            setAvailableLeads(dropdownLeads);
        } catch (error) {
            console.error("Error fetching Visit Scheduled/Done leads:", error);
        }
    }, [initialData]);

    // Fetch leads for dropdown and reset/prefill form on open
    useEffect(() => {

        if (initialData) {
            setSelectedLeadId(String(initialData.leadId ?? ""));
            setName(initialData.name ?? "");
            setMobile(initialData.phone ? String(initialData.phone) : "");
            setWhatsappNo(initialData.whatsapp ?? initialData.whatsappNo ? String(initialData.whatsapp ?? initialData.whatsappNo) : "");
            setEmail(initialData.email ?? "");
            setAddress(initialData.address ?? "");
            setCompany(initialData.company ?? "");
            setReferenceBySource(initialData.source ?? initialData.referenceBySource ?? "");
            setNameOfCp(initialData.nameOfCp ?? "");
            setRemarks(initialData.remarks ?? "");
            setInterestedIn(initialData.interest ?? initialData.interestedIn ?? "");
            setBudget(initialData.budgetInLakh !== undefined && initialData.budgetInLakh !== null
                ? getBudgetLabelFromNumber(initialData.budgetInLakh)
                : "");
            setPlanningToBuy(initialData.intendedPurchasePeriod ?? initialData.planningToBuy ?? "");
            setOccupation(initialData.occupation ?? "");
        } else {
            resetForm();
        }
        fetchVisitScheduledLeads();
    }
        , [open, initialData]);

    // Handlers
    const handleLeadNoChange = (value) => {
        const leadId = String(value ?? "");
        setSelectedLeadId(leadId);
        setError(!leadId ? "Lead is required" : "");
        if (!leadId) return;
        //  FIND LEAD FROM LEADS STATE (NOT ENQUIRIES)
        const selectedLead = leads.scheduled.find(
            (l) => String(l.leadId) === leadId || String(l.id) === leadId
        );
        if (!selectedLead) {
            console.warn("Lead not found for autofill");
            return;
        }
        //  Autofill ONLY from lead
        setName(selectedLead.name ?? "");
        setMobile(selectedLead.phone ? String(selectedLead.phone) : "");
        setWhatsappNo(selectedLead.whatsapp ? String(selectedLead.whatsapp) : "");
        setEmail(selectedLead.email ?? "");
        setAddress(selectedLead.address ?? "");
        setCompany(selectedLead.company ?? "");
        setReferenceBySource(selectedLead.source ?? "");
        setOccupation(selectedLead.occupation ?? "");
    };


    const handleNameChange = (e) => {
        const value = e?.target?.value ?? e;
        setName(value);
        setNameError(/^[A-Za-z ]*$/.test(String(value)) ? "" : "Only letters are allowed");
    };
    const handleMobileChange = (e) => {
        const value = e?.target?.value ?? e;
        const str = String(value);
        if (/^\d{0,10}$/.test(str)) {
            setMobile(str);
            setMobileError(str.length > 0 && str.length < 10 ? "Mobile number must be 10 digits" : "");
        }
    };
    const handleEmailChange = (e) => {
        const value = e?.target?.value ?? e;
        setEmail(value);
        const valid = !value || /.+@.+\..+/.test(String(value));
        setEmailError(valid ? "" : "Invalid email");
    };


    const handleSubmit = async () => {
        try {

            const basePayload = {
                id: selectedLeadId ? Number(selectedLeadId) : 0,
                name: name || "",
                phone: mobile ? parseInt(mobile) : 0,
                whatsapp: whatsappNo ? parseInt(whatsappNo) : 0,
                email: email || "",
                address: address || "",
                occupation: occupation || "",
                company: company || "",
                interest: interestedIn || "",
                budgetInLakh: parseBudgetToNumber(budget),
                intendedPurchasePeriod: planningToBuy || "",
                purchaseReason: "",
                source: referenceBySource || "",
                remarks: remarks || "",                     // Customer Feedback
                status: (initialData && initialData.status) ? initialData.status : "VISIT DONE",
            };

            if (isEdit) {
                const updatePayload = { ...basePayload };
                const res = await updateEnquiryAPI(initialData.id, updatePayload);
                if (res) {
                    toast.success("Visit updated successfully!");
                    onSuccess && onSuccess();
                }
                onClose && onClose();

            } else {
                const createPayload = {
                    ...basePayload,
                    leadId : selectedLeadId ? Number(selectedLeadId) : 0,
                    lastSiteVisit: new Date().toISOString()                    
                };
                const res = await createEnquiryAPI(createPayload);
                if (res) {
                    toast.success("Visit added successfully!");
                    resetForm();
                    onSuccess && onSuccess();
                }
                onClose && onClose();
            }
        } catch (e) {
            console.error("Submit visit failed:", e);
            toast.error("Failed to submit visit.");
        }
    };


    // useeffect for getting firm and executive list only when dialog opens:
    useEffect(() => {
        const loadFirms = async () => {
            try {
                const res = await getChannelPartnerFirm(1, 1000, "", "");
                const data = Array.isArray(res) ? res : res?.pagedRecords || [];
                setFirms(data);
            } catch (err) {
                console.error("Error fetching firms:", err);
            }
        };
        if (open) {
            loadFirms();
        }
    }, [open]);

    const form = {
        input: [

            {
                type: "dropdown",
                label: "Lead No.",
                class: "half-width",
                name: "leadNo",
                list: isEdit
                    ? availableLeads.map(l => ({
                        label: l.value,     //  ONLY Lead No in edit
                        value: l.value,
                    }))
                    : availableLeads,         //  Add visit: "id - name"
                defaultActive: (() => {
                    const list = isEdit
                        ? availableLeads.map(l => ({
                            label: l.value,
                            value: l.value,
                        }))
                        : availableLeads;

                    const idx = list.findIndex(
                        (l) => String(l.value) === String(selectedLeadId)
                    );
                    return selectedLeadId && idx >= 0 ? idx : undefined;
                })(),
                disabled: isEdit,
                onChange: (val) => {
                    if (isEdit) return; //  no change in edit
                    let value;
                    if (val?.target?.value !== undefined) value = val.target.value;
                    else if (val?.value !== undefined) value = val.value;
                    else value = val;

                    handleLeadNoChange(value);
                },
                errorMsg: error,
                required: "*",
            },

            isEdit
                ? {
                    type: "input",
                    label: "Name",
                    class: "half-width",
                    name: "name",
                    value: name,
                    onChange: handleNameChange,
                    errorMsg: nameError,
                    required: "*",
                }
                : {
                    type: "selectbox",
                    label: "Name",
                    placeholder: "Search Name",
                    class: "half-width",
                    name: "name",
                    selectedOptionList: availableNames,
                    value: name,
                    onChange: (selectedOption) => {
                        if (!selectedOption) {
                            setName("");
                            return;
                        }
                        const val = selectedOption.value;
                        setName(val);
                        const selectedLead = leads.scheduled.find(l => l.name === val);
                        if (selectedLead) {
                            setSelectedLeadId(String(selectedLead.id));
                            setMobile(String(selectedLead.phone ?? ""));
                            setWhatsappNo(String(selectedLead.whatsapp ?? ""));
                            setEmail(selectedLead.email ?? "");
                        }
                    },
                    required: "*",
                },
            isEdit
                ? {
                    //  EDIT VISIT → number input
                    type: "number",
                    label: "Mobile No.",
                    name: "mobile",
                    class: "half-width",
                    value: mobile,
                    onChange: handleMobileChange,
                    errorMsg: mobileError,
                    required: "*",
                }
                : {
                    //  ADD VISIT → selectable dropdown
                    type: "selectbox",
                    label: "Mobile No.",
                    placeholder: "Search Mobile No",
                    class: "half-width",
                    name: "mobile",
                    selectedOptionList: availableMobiles,
                    value: mobile,
                    onChange: (selectedOption) => {
                        if (!selectedOption) {
                            setMobile("");
                            setMobileError("Mobile number is required");
                            return;
                        }
                        const val = selectedOption.value;
                        setMobile(val);
                        setMobileError("");
                        const selectedLead = leads.scheduled.find(
                            l => String(l.phone) === String(val)
                        );
                        if (selectedLead) {
                            setName(selectedLead.name ?? "");
                            setSelectedLeadId(String(selectedLead.id));
                            setWhatsappNo(selectedLead.whatsapp ? String(selectedLead.whatsapp) : "");
                            setEmail(selectedLead.email ?? "");
                            setAddress(selectedLead.address ?? "");
                            setCompany(selectedLead.company ?? "");
                            setReferenceBySource(selectedLead.source ?? "");
                            setOccupation(selectedLead.occupation ?? "");
                        }
                    },
                    errorMsg: mobileError,
                    required: "*",
                },

            {
                type: "number",
                label: "WhatsApp No",
                name: "whatsappNo",
                class: "half-width",
                value: whatsappNo,
                onChange: (e) => {
                    const value = e.target?.value ?? e;
                    if (/^\d{0,10}$/.test(String(value))) {
                        setWhatsappNo(String(value));
                    }
                },
                errorMsg: whatsappNo.length > 0 && whatsappNo.length < 10 ? "Mobile number must be 10 digits" : "",
            },
            {
                type: "input",
                label: "Email",
                name: "email",
                class: "half-width",
                value: email,
                onChange: handleEmailChange,
                errorMsg: emailError,
            },
            {
                type: "input",
                label: "Address",
                class: "half-width",
                name: "address",
                value: address,
                onChange: (e) => setAddress(e.target.value),
            },
            {
                type: "input",
                label: "Company",
                class: "half-width",
                name: "company",
                value: company,
                onChange: (e) => setCompany(e.target.value),
            },
            {
                type: "input",
                label: "Reference by / Source",
                class: "half-width",
                name: "referenceBySource",
                value: referenceBySource,
                onChange: (e) => setReferenceBySource(e.target.value),
                required: "*",
            },
            {
                type: "dropdown",
                label: "Name of CP Firm",
                class: "half-width",
                list: firms.map(f => ({
                    label: f.firmName,
                    value: f.id
                })),
                onChange: (v) => {
                    const value = v?.value ?? v;
                    const selectedFirm = firms.find(f => f.id === Number(value));
                    setNameOfCp(selectedFirm?.firmName || "");
                    const execList = selectedFirm?.executives || [];
                    setExecutives(execList);
                    setSelectedCpExecutive("");  // reset executive
                    if (!execList || execList.length === 0) {
                        toast.warning("No executives available for selected firm");
                    }
                }
            },
            {
                type: "dropdown",
                label: "Name of CP Executive",
                class: "half-width",
                list: executives.map(ex => ({
                    label: ex.executiveName,
                    value: ex.id
                })),
                value: selectedCpExecutive || "",
                disabled: executives.length === 0,
                onChange: (v) => {
                    const value = v?.value ?? v;
                    const selectedEx = executives.find(ex => ex.id === Number(value));
                    setSelectedCpExecutive(selectedEx?.id || "");
                }
            },
            {
                type: "dropdown",
                label: "Interested In",
                class: "half-width",
                name: "interestedIn",
                list: ["2 BHK", "3 BHK", "Other"],
                defaultActive: (() => {
                    const list = ["2 BHK", "3 BHK", "Other"];
                    const idx = list.findIndex((v) => String(v) === String(interestedIn));
                    return idx >= 0 ? idx : undefined;
                })(),
                onChange: (val) => {
                    const value = typeof val === "object" && val?.value !== undefined ? val.value : val;
                    setInterestedIn(String(value));
                },
                required: "*",
            },
            {
                type: "dropdown",
                label: "Budget (Approx.)",
                name: "budget",
                class: "half-width",
                list: [
                    "45 L - 50 L",
                    "51 L - 55 L",
                    "56 to 60 L",
                    "61-65 L",
                    "66 -70 L",
                    "71L -75 L",
                    "Other",
                ],
                defaultActive: (() => {
                    const list = [
                        "45 L - 50 L",
                        "51 L - 55 L",
                        "56 to 60 L",
                        "61-65 L",
                        "66 -70 L",
                        "71L -75 L",
                        "Other",
                    ];
                    const idx = list.findIndex((v) => String(v) === String(budget));
                    return idx >= 0 ? idx : undefined;
                })(),
                onChange: (val) => {
                    const value = typeof val === "object" && val?.value !== undefined ? val.value : val;
                    setBudget(String(value));
                },
            },
            {
                type: "dropdown",
                label: "Planning To Buy Within?",
                name: "planningToBuy",
                class: "half-width",
                list: ["Immediately", "Within Week", "Within 1 Month"],
                defaultActive: (() => {
                    const list = ["Immediately", "Within Week", "Within 1 Month"];
                    const idx = list.findIndex((v) => String(v) === String(planningToBuy));
                    return idx >= 0 ? idx : undefined;
                })(),
                onChange: (val) => {
                    const value = typeof val === "object" && val?.value !== undefined ? val.value : val;
                    setPlanningToBuy(String(value));
                },
            },
            {
                type: "dropdown",
                label: "Occupation",
                name: "occupation",
                class: "half-width",
                list: ["Service / Job", "Business / Self employed", "Professional", "Other"],
                defaultActive: (() => {
                    const list = ["Service / Job", "Business / Self employed", "Professional", "Other"];
                    const idx = list.findIndex((v) => String(v) === String(occupation));
                    return idx >= 0 ? idx : undefined;
                })(),
                onChange: (val) => {
                    const value = typeof val === "object" && val?.value !== undefined ? val.value : val;
                    setOccupation(String(value));
                },
                required: "*",
            },
            {
                type: "textbox",
                label: "Customer Feedback",
                placeholder: "Enter customer feedback & Complete Followup Details here",
                class: "half-width",
                name: "remarks",
                value: remarks || "",
                onChange: (e) => setRemarks(e.target.value),
                classname: "",
            },
        ],
        button: [
            {
                type: "primary",
                label: "Cancel",
                onClick: () => onClose && onClose(),
            },
            { type: "secondary", label: "Submit", onClick: handleSubmit },
        ],
    };

    return (
        <Dialog
            open={open}
            onClose={(event, reason) => {
                if (reason === "backdropClick") return;
                if (reason === "escapeKeyDown") return;
                onClose && onClose();
            }}
            fullWidth
            maxWidth="md"
            fullScreen={isMobile}
            scroll="paper"
        >
            <DialogTitle className="dialog-title" >
                <span>{isEdit ? "Edit Visit" : "Add Visit"}</span>
                <IconButton
                    aria-label="close"
                    className="dialog-close-btn"
                    size="small"
                    onClick={() => {
                        resetForm();
                        onClose && onClose();
                    }}
                    sx={{ color: "#fff" }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent className="responsive-form">
                <InputFormCreator form={form} />
            </DialogContent>
            <DialogActions />
        </Dialog>
    );
};

export default AddNewEnquiry;

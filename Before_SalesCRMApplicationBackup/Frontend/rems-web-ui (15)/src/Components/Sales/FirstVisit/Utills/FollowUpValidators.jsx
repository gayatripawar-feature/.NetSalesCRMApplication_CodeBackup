export const INITIAL_FOLLOWUP_ERRORS = {
    visitType: "",
    status: "",
    nextFollowUp: "",
    visitScheduledDate: "",
    remark: "",
};

export const validateFollowupField = (field, value, status) => {
    switch (field) {
        case "visitType":
            if (!value || !value.trim()) return "visit Type is required";
            return "";
        case "status":
            if (!value) return "Status is required";
            return "";
        case "nextFollowUp":
            if (status === "Follow up" && !value)
                return "Next Follow Up Date is required";
            return "";
        case "visitScheduledDate":
            if (status === "Visit Scheduled" && !value)
                return "Visit Scheduled Date is required";
            return "";
        case "remark":
            if (value && value.length > 500)
                return "Remark should not exceed 500 characters";
            return "";
        default:
            return "";
    }
};

// ---------- FORM LEVEL VALIDATION ----------
export const validateFollowupForm = (formData) => {
    const errors = { ...INITIAL_FOLLOWUP_ERRORS };
    errors.visitType = validateFollowupField(
        "visitType",
        formData.visitType,
        formData.status
    );
    errors.status = validateFollowupField(
        "status",
        formData.status,
        formData.status
    );
    errors.nextFollowUp = validateFollowupField(
        "nextFollowUp",
        formData.nextFollowUp,
        formData.status
    );
    errors.visitScheduledDate = validateFollowupField(
        "visitScheduledDate",
        formData.visitScheduledDate,
        formData.status
    );
    errors.remark = validateFollowupField(
        "remark",
        formData.remark,
        formData.status
    );
    return errors;
};

// ---------- FINAL CHECK ----------
export const isFollowupFormValid = (errors) =>
    !Object.values(errors).some(Boolean);





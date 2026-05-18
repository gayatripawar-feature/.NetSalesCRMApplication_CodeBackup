import React from "react";
import InputFormCreator from "../../Constants/InputFormCreator";
import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton, useTheme, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { validateChannelPartnerFirm } from "./Validations/CPFormsValidations";

const AddEditCPFirm = ({
    open,
    onClose,
    formData = {},
    setFormData,
    onSubmit,
    mode = "add"
}) => {

    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [errors, setErrors] = React.useState({});
    const isEdit = mode === "edit";

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async () => {
        const validationErrors = validateChannelPartnerFirm(formData);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});
        try {
            await onSubmit();
        } catch (error) {
            console.error("Submit failed:", error);
        }
    };

    const form = {
        input: [
            {
                label: "CP Firm Name",
                name: "firmName",
                type: "input",
                value: formData?.firmName || "",
                class: "half-width",
                onChange: handleChange,
                required: "*",
                errorMsg: errors.firmName
            },
            {
                label: "Mobile No",
                name: "phone",
                type: "number",
                value: formData?.phone || "",
                class: "half-width",
                onChange: handleChange,
                required: "*",
                errorMsg: errors.mobile
            },
            {
                label: "Email",
                name: "email",
                type: "input",
                value: formData?.email || "",
                class: "half-width",
                onChange: handleChange
            },
            {
                label: "Website Address",
                name: "websiteAddress",
                type: "input",
                value: formData?.websiteAddress || "",
                class: "half-width",
                onChange: handleChange
            },
            {
                label: "RERA No",
                name: "rerano",
                type: "input",
                value: formData?.rerano || "",
                class: "half-width",
                onChange: handleChange
            },
            {
                label: "PAN No",
                name: "panNo",
                type: "input",
                value: formData?.panNo || "",
                class: "half-width",
                onChange: handleChange,

            },
            {
                label: "GST No",
                name: "gstNo",
                type: "input",
                value: formData?.gstNo || "",
                class: "half-width",
                onChange: handleChange
            },
            {
                label: "Location",
                name: "location",
                type: "input",
                value: formData?.location || "",
                class: "half-width",
                onChange: handleChange
            },
            {
                label: "Pin Code",
                name: "pinCode",
                type: "input",
                value: formData?.pinCode || "",
                class: "half-width",
                onChange: handleChange,

            },
            {
                label: "City",
                name: "city",
                type: "input",
                value: formData?.city || "",
                class: "half-width",
                onChange: handleChange
            },
            {
                label: "Postal Address",
                name: "address",
                type: "textbox",
                value: formData?.address || "",
                class: "half-width",
                onChange: handleChange,
                required: "*",
                errorMsg: errors.address
            }
        ],

        button: [
            {
                type: "primary",
                label: "Cancel",
                onClick: onClose
            },
            {
                type: "secondary",
                label: isEdit ? "Update" : "Submit",
                onClick: handleSubmit
            }
        ]
    };

    return (
        <Dialog
            open={open}
            onClose={(event, reason) => {
                if (reason === "backdropClick") return;
                if (reason === "escapeKeyDown") return;
                onClose();
            }}
            fullWidth
            maxWidth="md"
            fullScreen={isMobile}
            scroll="paper"
        >
            <DialogTitle className="dialog-title">
                {isEdit ? "Edit Channel Partner Firm" : "Add Channel Partner Firm"}
                <IconButton
                    size="small"
                    className="dialog-close-btn"
                    onClick={onClose}
                    sx={{ color: "#fff" }}
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <InputFormCreator form={form} />
            </DialogContent>
            <DialogActions />
        </Dialog>
    );
};

export default AddEditCPFirm;
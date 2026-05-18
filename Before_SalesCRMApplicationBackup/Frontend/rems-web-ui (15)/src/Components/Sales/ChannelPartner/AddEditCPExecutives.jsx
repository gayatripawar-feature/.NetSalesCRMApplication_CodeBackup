import React, { useState, useEffect } from "react";
import InputFormCreator from "../../Constants/InputFormCreator";
import { Dialog, DialogTitle, DialogContent, DialogActions, IconButton, useTheme, useMediaQuery } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import { ZoneTypes } from "../../Constants";
import { validateChannelPartnerExecutive } from "./Validations/CPFormsValidations";

const AddEditCPExecutive = ({ open, onClose, firmName, formData = {}, setFormData, onSubmit, mode = "add" }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (open) {
            if (mode === "edit" && formData) {
                // Map incoming data to form fields
                setFormData({
                    ...formData,
                    name: formData.name ?? formData.executiveName ?? "",
                    firmName: formData.firmName ?? firmName ?? ""
                });
            } else if (mode === "add") {
                //  set the firm name for a new executive
                setFormData({
                    firmName: firmName ?? "",
                    name: "",
                    designation: "",
                    phone: "",
                    email: "",
                    zone: ""
                });
            }
        }
    }, [open, mode]); // Only run when the dialog actually opens

    const handleChange = (field) => (eOrValue) => {
        const value = eOrValue?.target?.value ?? eOrValue;
        setFormData(prev => ({ ...prev, [field]: value }));
        setErrors(prev => ({ ...prev, [field]: "" }));
    };

    const handleSubmit = () => {
        console.log(`${mode === "add" ? "Submit" : "Update"} button clicked`);
        const dataToValidate = {
            ...formData,
            name: formData?.name ?? formData?.executiveName,
            firmName: formData?.firmName ?? firmName
        };
        const validationErrors = validateChannelPartnerExecutive(dataToValidate);
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        setErrors({});
        if (onSubmit) {
            const payload = mode === "edit" ? {
                id: formData.id,
                firmId: formData.firmId,
                executiveName: formData.name ?? formData.executiveName,
                designation: formData.designation,
                phone: formData.phone,
                email: formData.email,
                zone: formData.zone,
                isActive: formData.isActive ?? true
            } : formData;
            onSubmit(payload);
            onClose();
        } else {
            console.log("onSubmit function not provided!");
        }
    };

    // Map API/row keys to form keys: 
    const formValues = {
        firmName: formData?.firmName ?? firmName ?? "",
        name: formData?.name ?? formData?.executiveName ?? "",
        designation: formData?.designation ?? "",
        phone: formData?.phone ?? "",
        email: formData?.email ?? "",
        zone: formData?.zone ?? ""
    };

    const form = {
        input: [
            {
                label: "CP Firm Name",
                name: "firmName",
                type: "input",
                class: "half-width",
                value: formValues.firmName,
                onChange: handleChange("firmName"),
                required: "*",
                errorMsg: errors.firmName
            },
            {
                label: "Executive Name",
                name: "name",
                type: "input",
                class: "half-width",
                value: formValues.name,
                onChange: handleChange("name"),
                required: "*",
                errorMsg: errors.name
            },
            {
                label: "Designation",
                name: "designation",
                type: "input",
                class: "half-width",
                value: formValues.designation,
                onChange: handleChange("designation"),
            },
            {
                label: "Mobile No",
                name: "phone",
                type: "number",
                class: "half-width",
                value: formValues.phone,
                onChange: handleChange("phone"),
                required: "*",
                errorMsg: errors.phone
            },
            {
                label: "Email",
                name: "email",
                type: "input",
                class: "half-width",
                value: formValues.email,
                onChange: handleChange("email"),
            },

            {
                label: "Zone",
                name: "zone",
                type: "dropdown",
                list: ZoneTypes,
                class: "half-width",
                value: formData?.zone || "",
                defaultActive: ZoneTypes.findIndex(
                    (z) => z === (formData?.zone || "")
                ),
                onChange: (v) => {
                    // Handle both object {value: 'South'} or string 'South'
                    const val = v?.target?.value ?? v?.value ?? v;
                    setFormData(prev => ({ ...prev, zone: val }));
                    setErrors(prev => ({ ...prev, zone: "" }));
                },
                required: "*",
                errorMsg: errors.zone
            }
        ],
        button: [
            { type: "primary", label: "Cancel", onClick: () => onClose() },
            { type: "secondary", label: mode === "add" ? "Submit" : "Update", onClick: handleSubmit }
        ]
    };

  

    return (
        <Dialog
            open={open}
            onClose={(event, reason) => {
                onClose && onClose();
            }}
            fullWidth
            maxWidth="md"
            fullScreen={isMobile}
            scroll="paper"
        >
            <DialogTitle className="dialog-title">
                {mode === "add" ? "Add Executive For Firm" : "Edit Executive"} - {firmName || ""}
                <IconButton
                    aria-label="close"
                    className="dialog-close-btn"
                    size="small"
                    onClick={() => onClose && onClose()}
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

export default AddEditCPExecutive;
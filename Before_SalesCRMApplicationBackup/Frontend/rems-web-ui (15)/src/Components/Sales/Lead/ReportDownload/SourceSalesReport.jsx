import React from "react";
import { Dialog, DialogTitle, DialogContent, Box } from "@mui/material";
import InputFormCreator from "../../../Constants/InputFormCreator";
import Button from '../../../Constants/Button/index.jsx';
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];
const SourceSalesReport = ({
    open,
    onClose,
    selectedReportType,
    setSelectedReportType,
    selectedMonth,
    setSelectedMonth,
}) => {
    const handleClear = () => {
        setSelectedReportType("");
        setSelectedMonth("");
    };
    const formValues = {
        selectedReportType,
        selectedMonth,
    };
    const handleFieldChange = (name, value) => {
        if (name === "selectedReportType") setSelectedReportType(value);
        if (name === "selectedMonth") setSelectedMonth(value);
    };
    const form = {
        input: [
            {
                type: "dropdown",
                label: "Select Report Type",
                name: "selectedReportType",
                placeholder: "Select",
                list: ["Source wise", "Sales person Wise"],
                value: selectedReportType,
                onChange: (val) => {
                    const map = {
                        "Source wise": "sourcewise",
                        "Sales person Wise": "salespersonwise",
                    };
                    setSelectedReportType(map[val] || "");
                },
            },
            {
                type: "dropdown",
                label: "Month",
                name: "selectedMonth",
                placeholder: "Select Month",
                list: monthNames,
                value: selectedMonth,
                onChange: (val) => setSelectedMonth(val),
            },
        ],
        button: [],
    };
    return (
        <Dialog
            open={open}
            onClose={(event, reason) => {
                // Prevent closing on backdrop click or escape key
                if (reason === "backdropClick" || reason === "escapeKeyDown") {
                    return;
                }
                onClose();
            }}
            maxWidth="xs"
            fullWidth
            PaperProps={{
                sx: { width: { xs: "95%", sm: "auto" }, mx: "auto" },
            }}
        >
            <DialogTitle className="dialog-title"> Select Report Details
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{
                        color: '#fff'
                    }}
                >
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent className="dialog-content"  >
                <Box >
                    <InputFormCreator
                        form={form}
                        values={formValues}
                        handleChange={handleFieldChange}
                    />
                    <Button
                        title="Cancel"
                        type="primary"
                        onclick={onClose}
                    />
                    <Button
                        title="Clear"
                        type="secondary"
                        onclick={handleClear}
                    />
                </Box>
            </DialogContent>
        </Dialog>
    );
};
export default SourceSalesReport;

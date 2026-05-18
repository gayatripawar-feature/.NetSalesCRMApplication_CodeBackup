import React, { useState, useEffect } from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions, useMediaQuery, useTheme } from "@mui/material";
import InputFormCreator from "../../../Constants/InputFormCreator";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Button from "../../../Constants/Button";
const OutshareDisplayForm = ({
    open,
    onClose,
    isEditing = false,
    initialData = [],
    onSubmit = () => { },
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const options = ["Sales", "CRM", "Admin", "Legal", "Engineering", "Accounting", "Developer"];
    const documentTypes = [
        "MCA certificate", "PAN Card", "Shop Act (Form G)", "Shop Act (Form F)", "Udhyam Aadhar",
        "TAN Certificate", "GST Certifiacte", "RERA Bank Account Details", "7/12", "Paper Notice",
        "Sale Deed", "POA", "Mutation Entry", "Development Agreement", "Power of Attorney",
        "Garden NOC", "Water NOC", "Drainage NOC", "Fire NOC", "Pollution NOC", "Highway Authority",
        "EC (IA)", "Aviation NOC", "NA Order", "Brouchure", "Google Location", "Demarcation Plan",
        "Sanctioned Plan", "Draft Agreement", "TAX NOC", "Soil Testing Report", "DP Opinion",
        "Zone Certificate", "Rain Water Harvesting Certificate", "Solar Installation Certificate",
        "STP Plant Installation Certificate", "Plinth Level certificate", "PMC Work Order",
        "Certificate Of Incorporation", "Partnership Deed", "Supplementary Deed",
        "Search and Title Report", "Letterhead", "Commencement Certificate", "IOD Issue Copy",
        "Google Plot Image", "Rent Agreement", "Table F", "Old Legal Documents SD", "ITR",
        "Sales MIS", "Cash flow & Schedule", "CF Data", "SRO Certificate", "MOU Attach Annexure",
        "Cost sheet", "Mail", "Old to New Certifiacte All", "Architect Certificate(Quartely)",
        "Engineer Certificate(Quartely)", "CA Certificate(Quartely)"
    ];
    const [rows, setRows] = useState([
        { shareTo: [], documentType: "", files: [] },
    ]);
    // ---- Prefill rows when dialog opens ----
    useEffect(() => {
        if (open && isEditing && initialData?.length) {
            const normalized = initialData.map((r) => ({
                shareTo: Array.isArray(r.shareTo)
                    ? r.shareTo.map((s) => s.toString().trim())
                    : r.shareTo
                        ? [r.shareTo.toString().trim()]
                        : [],
                documentType: r.documentType ? r.documentType.toString().trim() : "",
                files: r.files || [],
            }));
            setRows(normalized);
        } else if (open) {
            setRows([{ shareTo: [], documentType: "", files: [] }]);
        }
    }, [open, isEditing, initialData]);

    const handleShareToChange = (value, index) => {
        const newRows = [...rows];
        newRows[index].shareTo = Array.isArray(value) ? value : [value];
        setRows(newRows);
    };

    const handleDocumentTypeChange = (value, index) => {
        const newRows = [...rows];
        newRows[index].documentType = value;
        setRows(newRows);
    };

    const handleFileChange = (event, index) => {
        const files = Array.from(event.target.files);
        const newRows = [...rows];
        newRows[index].files = files;
        setRows(newRows);
    };
    const addRow = () => setRows([...rows, { shareTo: [], documentType: "", files: [] }]);
    const removeRow = (index) => setRows(rows.filter((_, i) => i !== index));
    const handleSubmit = () => {
        const formatted = rows.map((r) => ({
            shareTo: r.shareTo,
            documentType: r.documentType,
            files: r.files,
            document: r.files?.map((f) => f.name).join(", "),
            timestamp: r.timestamp || new Date().toLocaleString() + Math.random()
        }));
        onSubmit(formatted);
        onClose();
    };
    const handleUpdate = () => {
        const formatted = rows.map((r, index) => ({
            shareTo: r.shareTo,
            documentType: r.documentType,
            files: r.files,
            document: r.files?.map((f) => f.name).join(", "),
            timestamp: (index === 0 && initialData[0]?.timestamp)
                ? initialData[0].timestamp
                : (new Date().toLocaleString() + Math.random()),
        }));
        onSubmit(formatted, true);
        onClose();
    };
    const handleCancel = () => onClose();
    const form = {
        input: rows.flatMap((row, index) => [
            {
                type: "dropdown",
                label: "Share To",
                list: options,
                defaultActive: row.shareTo.map(item => options.indexOf(item)).filter(index => index !== -1),
                multiple: true,
                onChange: (v) => handleShareToChange(Array.isArray(v) ? v : [v], index),
                required: "*",

            },
            {
                type: "dropdown",
                label: "Type of Document",
                list: documentTypes,
                defaultActive: documentTypes.indexOf(row.documentType || ""),
                onChange: (v) => handleDocumentTypeChange(v, index),
                required: "*",
            },
            {
                type: "fileupload",
                label: "Document",
                files: row.files,
                fileChange: (e) => handleFileChange(e, index),
                required: "*",
            },
            {
                type: "component",
                component: (
                    <div>
                        {rows.length > 1 && (
                            <Button
                                title="Remove"
                                type="button-1"
                                onclick={() => removeRow(index)}
                            />
                        )}
                    </div>
                ),
            },
            { type: "component", component: <hr /> },
        ]),
        button: [
            { type: "primary", label: "Cancel", onClick: handleCancel },
            { type: "secondary", label: isEditing ? "Update" : "Submit", onClick: isEditing ? handleUpdate : handleSubmit },
            { type: "secondary", label: "Add Row", onClick: addRow },
        ],
    };

    return (
        <Dialog open={open} onClose={onClose} fullWidth maxWidth="md" fullScreen={isMobile}>
            <DialogTitle className="dialog-title">
                {isEditing ? "Edit Share Information" : "Add Share Information"}
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{ color: '#fff' }}>
                    <CloseIcon />
                </IconButton>
            </DialogTitle>
            <DialogContent>
                <InputFormCreator form={form} />
            </DialogContent>
            <DialogActions />
        </Dialog>
    );
};

export default OutshareDisplayForm;

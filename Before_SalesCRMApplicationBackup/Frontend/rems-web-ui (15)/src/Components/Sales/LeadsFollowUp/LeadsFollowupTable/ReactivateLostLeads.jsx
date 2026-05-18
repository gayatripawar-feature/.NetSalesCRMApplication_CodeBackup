import React from "react";
import InputFormCreator from "../../../Constants/InputFormCreator";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    useTheme,
    useMediaQuery,
    IconButton,
    Typography,
    Box
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const ReactivateLostLeads = ({ selectedRow, open, handleClose, handleConfirm }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    if (!selectedRow) return null;

    const form = {
        input: [],   // No inputs needed
        button: [
            {
                type: "primary",
                label: "Cancel",
                onClick: handleClose
            },
            {
                type: "secondary",
                label: "Confirm",
                onClick: () => handleConfirm(selectedRow.id)
            }
        ]
    };

    return (
        <Dialog
            open={open}
            fullWidth
            maxWidth="xs"
            fullScreen={isMobile}
            onClose={(event, reason) => {
                if (reason === "backdropClick" || reason === "escapeKeyDown") {
                    return;
                }
                handleClose();
            }}
        >
            <DialogTitle className="dialog-title">
                Reactivate Lead
                <IconButton
                    aria-label="close"
                    onClick={handleClose}
                    sx={{ color: "#fff" }}
                    size="small"
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>

            <DialogContent className="responsive-form">

                <Box pt={1}>
                    <Typography>
                        Do you want to reactivate the Lead ? <br />
                        Name: <strong>{selectedRow?.name}</strong> <br />
                        ID: <strong>{selectedRow?.id}</strong>
                    </Typography>
                </Box>

                <InputFormCreator form={form} />
            </DialogContent>
        </Dialog>
    );
};

export default ReactivateLostLeads;

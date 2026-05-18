import React from "react";
import InputFormCreator from "../../../../Constants/InputFormCreator";
import { Dialog, DialogTitle, DialogContent, useTheme, useMediaQuery, IconButton, Typography, Box} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";

const ReactivateLostVisits = ({ selectedRow,open,onClose,onSubmit }) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    if (!selectedRow) return null;
    const form = {
        input: [],
        button: [
            {
                type: "primary",
                label: "Cancel",
                onClick: onClose
            },
            {
                type: "secondary",
                label: "Confirm",
                onClick: () => onSubmit(selectedRow.id)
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
                onClose();
            }}>
            <DialogTitle className="dialog-title">
                Reactivate Visit
                <IconButton
                    aria-label="close"
                    onClick={onClose}
                    sx={{ color: "#fff" }}
                    size="small"
                >
                    <CloseIcon fontSize="small" />
                </IconButton>
            </DialogTitle>
            <DialogContent className="responsive-form">
                <Box pt={1}>
                    <Typography>
                        Do you want to reactivate the Visit ? <br />
                        Name: <strong>{selectedRow?.name}</strong> <br />
                        Visit No.: <strong>{selectedRow?.id}</strong>
                    </Typography>
                </Box>
                <InputFormCreator form={form} />
            </DialogContent>
        </Dialog>
    );
};

export default ReactivateLostVisits;

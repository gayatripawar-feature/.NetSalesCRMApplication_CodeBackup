import React, { useState } from "react";
import GridPagination from "../../Constants/GridPagination";
import { Tooltip, Box, Dialog, DialogContent, DialogTitle, IconButton } from "@mui/material";
import { FaEdit } from 'react-icons/fa';
import DeleteIcon from "@mui/icons-material/Delete";
import "../../Constants/Icons/index.css";
import Button from "../../Constants/Button";
import Modal from "../../Constants/Modal";
import AddEditCPExecutive from "./AddEditCPExecutives";
import CloseIcon from "@mui/icons-material/Close";
import { formatDate } from "../../Constants/Utils";
import { deleteChannelPartnerExecutive } from "./Api/HelperApi";

const ViewExecutives = ({ open, onClose, executiveList, onEdit, onDelete, firmName, firmId, onAdd }) => {
    const [showExecDialog, setShowExecDialog] = useState(false);
    const [execDialogMode, setExecDialogMode] = useState("add");
    const [selectedExecutive, setSelectedExecutive] = useState(null);
    const [openDelete, setOpenDelete] = useState(false);
    const [executiveToDelete, setExecutiveToDelete] = useState(null);

    const handleEditExecutive = (item) => {
        setSelectedExecutive({ ...item }); // Use spread to ensure a new object reference
        setExecDialogMode("edit");
        setShowExecDialog(true);
    };

    const handleDeleteClick = (item) => {
        setExecutiveToDelete(item);
        setOpenDelete(true);
    };

    const handleConfirmDelete = async () => {
        if (!executiveToDelete?.id) return;
        try {
            const response = await deleteChannelPartnerExecutive(firmId, executiveToDelete.id);
            // Refresh the list by calling the parent callback
            if (onDelete) {
                onDelete(executiveToDelete);// notify parent to update state
            }
        } catch (error) {
            console.error("Error deleting executive:", error);
        } finally {
            setOpenDelete(false);
            setExecutiveToDelete(null);
        }
    };

    const handleCancelDelete = () => {
        setOpenDelete(false);
        setExecutiveToDelete(null);
    };


    const ActionCell = ({ item, index, handleEdit, handleDelete }) => (
        <div className="action-cell">
            <Tooltip title="Edit Executives">
                <Box
                    className="icon-circle icon-primary"
                    onClick={() => handleEdit?.(item, index)}
                >
                    <FaEdit sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>

            <Tooltip title="Delete Executives">
                <Box
                    className="icon-circle icon-primary"
                    onClick={() => handleDelete?.(item, index)}
                >
                    <DeleteIcon sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip>
        </div>
    );
    const columnDefs = [
        {
            headerName: "ACTION",
            width: 130,
            cellRenderer: (params) => (
                <ActionCell
                    item={params.data}
                    index={params.rowIndex}
                    handleEdit={handleEditExecutive}
                    handleDelete={handleDeleteClick}
                />
            ),
        },
        {
            headerName: "TIMESTAMP",
            field: "lastUpdatedDate",
            minWidth: 180,
            valueGetter: (params) =>
                params.data?.lastUpdatedDate
                    ? formatDate(params.data.lastUpdatedDate)
                    : "-",
        },
        { headerName: "EXECUTIVE NAME", field: "executiveName", minWidth: 200 },
        { headerName: "DESIGNATION", field: "designation", minWidth: 180 },
        { headerName: "MOBILE NO.", field: "phone", minWidth: 130 },
        { headerName: "EMAIL", field: "email", minWidth: 160 },
        { headerName: "ZONE", field: "zone", minWidth: 120 }
    ];

    return (
        <>
            <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
                <DialogTitle className="dialog-title">Executives Of Channel Partner Firm -  {firmName || "-"}
                    <IconButton
                        aria-label="close"
                        className="dialog-close-btn"
                        size="small"
                        onClick={() => {
                            onClose && onClose();
                        }}
                        sx={{ color: "#fff" }}
                    >
                        <CloseIcon fontSize="small" />
                    </IconButton>
                </DialogTitle>
                <DialogContent dividers sx={{ height: 600, display: "flex", flexDirection: "column" }}>
                    <div className=" mb-1 d-flex justify-content-start">
                        <Button
                            title="+ Add Executive"
                            type="secondary"
                            onclick={() => {
                                setShowExecDialog(false);
                                setSelectedExecutive({});
                                setExecDialogMode("add");
                                setShowExecDialog(true);
                            }}
                        />
                    </div>
                    <div className="flex-grow-1 overflow-auto">
                        <GridPagination
                            columnDefs={columnDefs}
                            rowData={executiveList}
                            pageSize={10}
                            currentPage={0}
                        />
                    </div>
                </DialogContent>
            </Dialog>

            <AddEditCPExecutive
                key={`${execDialogMode}-${selectedExecutive?.id ?? "new"}-${showExecDialog ? "open" : "closed"}`}
                open={showExecDialog}
                onClose={() => {
                    setShowExecDialog(false);
                    setSelectedExecutive(null);
                }}
                firmName={firmName || ""}
                formData={selectedExecutive || {}}
                setFormData={setSelectedExecutive}
                onSubmit={(payload) => {
                    if (execDialogMode === "add") {
                        //  Call the onAdd prop for new executives
                        if (onAdd) {
                            onAdd(payload);
                        }
                    } else {
                        // Call onEdit for existing ones
                        if (onEdit) {
                            onEdit(payload);
                        }
                    }
                    setShowExecDialog(false);
                }}
                mode={execDialogMode}
            />
            {/* delete confirmation modal */}
            <Modal
                isOpen={openDelete}
                headerOverride
                header={<h6>Confirm Delete ?</h6>}
                footerOverride
                modalClass=""
                footer={
                    <div className="controls">
                        <Button
                            title="Cancel"
                            type="default"
                            onclick={handleCancelDelete}
                        />
                        <Button
                            title="Delete"
                            type="secondary"
                            onclick={handleConfirmDelete}
                        />
                    </div>
                }
            >
                Are you sure you want to delete the Executive ? <br />
                <strong>FirmName : {executiveToDelete?.firmName}</strong><br />
                <strong>Name : {executiveToDelete?.executiveName}</strong><br />
            </Modal>
        </>
    );
};

export default ViewExecutives;
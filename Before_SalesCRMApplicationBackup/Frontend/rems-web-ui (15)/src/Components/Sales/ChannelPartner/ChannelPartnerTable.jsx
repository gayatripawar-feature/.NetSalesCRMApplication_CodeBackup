import React, { useState } from "react";
import GridPagination from "../../Constants/GridPagination";
import { Tooltip, Box } from "@mui/material";
import { FaEdit } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { FaUserPlus } from "react-icons/fa";
import TooltipCell from "../../Constants/TooltipCell";
import { FaEye } from "react-icons/fa";
import AddEditCPExecutive from "./AddEditCPExecutives";
import Modal from "../../Constants/Modal";
import Button from "../../Constants/Button";
import DeleteIcon from "@mui/icons-material/Delete";
import "../../Constants/Icons/index.css";
import { createChannelPartnerExecutive } from "./Api/HelperApi";
import { formatDate } from "../../Constants/Utils";

const ChannelPartnerTable = ({
    data = [],
    totalItems,
    pageSize,
    currentPage,
    onPageChange,
    onPageSizeChange,
    onEdit,
    onAddExecutive,
    onViewExecutives,
    onDelete,
    refreshFirms
}) => {

    const [openAddExec, setOpenAddExec] = useState(false);
    const [selectedFirm, setSelectedFirm] = useState(null);
    const [execData, setExecData] = useState({});
    const [execDialogMode, setExecDialogMode] = useState("add");
    // delete confirmation
    const [openDelete, setOpenDelete] = useState(false);
    const [firmToDelete, setFirmToDelete] = useState(null);

    const handleAddExecutiveClick = (firm) => {
        setSelectedFirm(firm);
        setExecData({});            // clear form
        setExecDialogMode("add");   // set mode
        setOpenAddExec(true);
    };

    const handleAddExecutiveSubmit = async (executiveData) => {
        if (!selectedFirm?.id) return;
        const payload = {
            firmId: selectedFirm.id,
            executiveName: executiveData.name,
            designation: executiveData.designation,
            phone: executiveData.phone,
            email: executiveData.email,
            zone: executiveData.zone
        };
        try {
            const response = await createChannelPartnerExecutive(selectedFirm.id, payload);
            console.log("Executive Added:", response);
            toast.success("Executive added successfully!");
            setOpenAddExec(false);   // close modal
            setExecData({});         // reset form
            refreshFirms();        //     refresh table immediately
        } catch (error) {
            console.error("Failed to add executive:", error);
        }
    };
    const handleDeleteClick = (firm) => {
        setFirmToDelete(firm);
        setOpenDelete(true);
    };

    const handleConfirmDelete = () => {
        if (onDelete && firmToDelete) {
            onDelete(firmToDelete.id); // call parent delete handler
        }
        setOpenDelete(false);
        setFirmToDelete(null);
    };

    const handleCancelDelete = () => {
        setOpenDelete(false);
        setFirmToDelete(null);
    };

    const ActionCell = ({ item }) => (
        <Box display="flex" gap={1}>
            {/* Edit Icon */}
            <Tooltip title="Edit Channel Partner Firm" arrow>
                <Box
                    className="icon-circle icon-primary"
                    onClick={() => onEdit(item)}
                >
                    <FaEdit size={14} />
                </Box>
            </Tooltip>

            <Tooltip title="Delete Channel Partner Firm" arrow>
                <Box
                    className="icon-circle icon-primary"
                    onClick={() => handleDeleteClick(item)}
                >
                    <DeleteIcon sx={{ fontSize: 18 }} />
                </Box>
            </Tooltip >

            {/* Add Executive Icon */}
            < Tooltip title="Add Executives" arrow >
                <Box
                    className="icon-circle icon-success"
                    onClick={() => handleAddExecutiveClick(item)}
                >
                    <FaUserPlus size={14} />
                </Box>
            </Tooltip >

        </Box >
    );


    const columnDefs = React.useMemo(() => [
        {
            headerName: "ACTION",
            field: "action",
            width: 140,
            cellRenderer: (params) => <ActionCell item={params.data} />,
            suppressSizeToFit: true,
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
        { headerName: "FIRM NAME", field: "firmName", minWidth: 200 },
        {
            headerName: "VIEW EXECUTIVES",
            field: "viewExecutives",
            width: 150,
            cellRenderer: (params) => (
                <Tooltip title="View Executives" arrow>
                    <Box
                        className="icon-circle icon-primary"
                        onClick={() => onViewExecutives(params.data)}
                        sx={{ cursor: "pointer" }}
                    >
                        <FaEye size={14} />
                    </Box>
                </Tooltip>
            )
        },
        {
            headerName: "MOBILE NO.",
            field: "phone",
            minWidth: 160,
            cellRenderer: (params) => <TooltipCell value={params.value} />,
        },
        { headerName: " WEBSITE ADDRESS", field: "website", minWidth: 200 },
        { headerName: " EMAIL", field: "email", minWidth: 200 },
        { headerName: "POSTAL ADDRESS", field: "address", minWidth: 250 },
        { headerName: "PIN CODE", field: "pinCode", minWidth: 120 },
        { headerName: "RERA NO", field: "rerano", minWidth: 120 },
        { headerName: "PAN NO", field: "panNo", minWidth: 100 },
        { headerName: "GST NO", field: "gstNo", minWidth: 100 },
        { headerName: "LOCATION", field: "location", minWidth: 150 },

        { headerName: "CITY", field: "city", minWidth: 150 },

    ], []);



    const rowData = React.useMemo(() => {
        return data.map((item) => {
            let latestExecutive = null;
            if (item.executives && item.executives.length > 0) {
                latestExecutive = [...item.executives].sort(
                    (a, b) => new Date(b.lastUpdatedDate) - new Date(a.lastUpdatedDate)
                )[0];
            }
            return {
                ...item,
                id: item.id || "-",
                timestamp: item.timestamp || "-",
                firmName: item.firmName || "-",
                executiveName: latestExecutive?.executiveName || "-",
                designation: latestExecutive?.designation || "-",
                mobile: latestExecutive?.phone || "-",
                website: item.websiteAddress || "-",
                email: item.email || "-",
                address: item.address || "-",
                pinCode: item.pinCode || "-",
                location: item.location || "-",
                state: item.state || "-",
                city: item.city || "-",
            };
        });
    }, [data]);

    return (
        <div className="grid-wrapper">
            <GridPagination
                columnDefs={columnDefs}
                rowData={rowData}
                totalItems={totalItems}
                pageSize={pageSize}
                currentPage={currentPage}
                paginationMode="server"
                onPageChange={onPageChange}
                onPageSizeChange={onPageSizeChange}
            />

            {/* Add Executive */}
            <AddEditCPExecutive
                open={openAddExec}
                formData={execData}
                setFormData={setExecData}
                firmName={selectedFirm?.firmName || ""}
                mode={execDialogMode}
                onClose={() => setOpenAddExec(false)}
                onSubmit={(payload) => {
                    handleAddExecutiveSubmit(payload);
                    setOpenAddExec(false);
                }}
            />

            {/* Delete Confirmation Dialog */}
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
                Are you sure you want to delete the Channel Partner Firm ? <br />
                <strong>Firm Name : {firmToDelete?.firmName}</strong><br />

            </Modal>
        </div>
    );
};

export default ChannelPartnerTable;
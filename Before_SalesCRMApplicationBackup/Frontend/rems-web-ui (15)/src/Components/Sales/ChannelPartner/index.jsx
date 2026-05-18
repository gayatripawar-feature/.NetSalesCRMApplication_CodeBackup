import { useState, useEffect } from "react";
import { FaUsers, FaFileDownload } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { IconButton, Menu, MenuItem, Tooltip, useMediaQuery, useTheme } from "@mui/material";
import Button from '../../Constants/Button/index.jsx';
import NavigationBar from "../../Constants/navbar";
import ChannelPartnerTable from "./ChannelPartnerTable.jsx";
import AddEditCPFirm from "./AddEditCPFirm.jsx";
import ViewExecutives from "./ViewExecutives";
import {
    createChannelPartnerFirm, updateChannelPartnerFirm, deleteChannelPartnerFirm, createChannelPartnerExecutive,
    getChannelPartnerFirm, updateChannelPartnerExecutive, deleteChannelPartnerExecutive
} from "./Api/HelperApi.jsx";
import { generateChannelPartnerPDF } from "./Utills/PDFUtills.jsx";
import "../index.css";

const ChannelPartner = () => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [anchorEl, setAnchorEl] = useState(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [dialogMode, setDialogMode] = useState("add");
    const [showViewDialog, setShowViewDialog] = useState(false);
    const [executiveList, setExecutiveList] = useState([]);
    const [selectedFirm, setSelectedFirm] = useState(null);
    const [channelPartners, setChannelPartners] = useState([]);
    const [totalItems, setTotalItems] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const open = Boolean(anchorEl);

    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };

    const handleEditFirm = (rowData) => {
        setSelectedFirm(rowData);
        setFormData(rowData);
        setDialogMode("edit");
        setOpenDialog(true);
    };

    // Pagination :
    const [newPageSize, setNewPageSize] = useState(10);
    const [pagination, setPagination] = useState({
        page: 0,
        size: 10,
        total: 0,
    });

    const getAndSetList = () => {
        setPagination(prev => ({
            ...prev,
            page: 0,                 // reset to first page
            size: Number(newPageSize) || prev.size,
        }));
    };


    //GEt Firms :
    const fetchChannelPartnersFirms = async (page = currentPage, size = newPageSize) => {
        try {
            const resp = await getChannelPartnerFirm(page, size, searchTerm || "", fromDate || "", toDate || "", "");
            setChannelPartners(resp.data?.pagedRecords || []); // used 'pagedRecords'
            setTotalItems(resp.data?.totalRecords || 0);       // used 'totalRecords'
        } catch (error) {
            console.error("Failed to fetch channel partners:", error);
        }
    };

    useEffect(() => {
        fetchChannelPartnersFirms();
    }, [searchTerm, currentPage, newPageSize]);

    const initialFormState = {
        firmName: "",
        phone: "",
        email: "",
        websiteAddress: "",
        rerano: "",
        panNo: "",
        gstNo: "",
        address: "",
        pinCode: "",
        location: "",
        city: ""
    };

    const [formData, setFormData] = useState(initialFormState);

    // Handlers date filter :
    const handleOnStartDateChange = (e) => {
        const startDateVal = e?.target?.value ?? e ?? "";
        setFromDate(String(startDateVal));
    };

    const handleOnEndDateChange = (e) => {
        const endDateVal = e?.target?.value ?? e ?? "";
        setToDate(String(endDateVal));
    };

    const handleClearFilters = () => {
        setFromDate("");
        setToDate("");
        setPagination(prev => ({ ...prev, page: 0 }));
    };

    const downloadChannelPartner = () => {
        generateChannelPartnerPDF();
        handleMenuClose();
    };

    // Search & Date filter :
    const handleSearchInputChange = (e) => {
        const val = e?.target?.value ?? "";
        setSearchTerm(val); // only handle search
    };


    // Date filters for client-side filtering:
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // Create Channel Partner Firm :
    const handleSubmitFirm = async () => {
        try {
            const payload = {
                firmName: formData.firmName,
                phone: formData.phone,
                email: formData.email,
                websiteAddress: formData.websiteAddress,
                rerano: formData.rerano,
                panNo: formData.panNo,
                gstNo: formData.gstNo,
                address: formData.address,
                pinCode: formData.pinCode,
                location: formData.location,
                city: formData.city
            };
            const response = await createChannelPartnerFirm(payload);
            toast.success("Firm created successfully!");
            setFormData(initialFormState);    // reset only after success
            setOpenDialog(false);           // close dialog
            await fetchChannelPartnersFirms();
        } catch (error) {
            console.error("Error creating firm:", error);
            toast.error(error.message || "Failed to create firm");
        }
    };

    // Update Channel Partner Firm :
    const handleUpdateFirm = async () => {
        try {
            const payload = {
                firmName: formData.firmName,
                phone: formData.phone,
                email: formData.email,
                websiteAddress: formData.websiteAddress,
                rerano: formData.rerano,
                panNo: formData.panNo,
                gstNo: formData.gstNo,
                address: formData.address,
                pinCode: formData.pinCode,
                location: formData.location,
                city: formData.city
            };
            const response = await updateChannelPartnerFirm(selectedFirm.id, payload);
            toast.success("Firm updated successfully!");
            setOpenDialog(false);
            setFormData(initialFormState);
            await fetchChannelPartnersFirms();
        } catch (error) {
            console.error("Error updating firm:", error);
            toast.error("Failed to update firm");
        }
    };

    //Delete Channel Partner Firm :
    const handleDeleteFirm = async (id) => {
        try {
            const response = await deleteChannelPartnerFirm(id);
            toast.success("Firm deleted successfully!");
            fetchChannelPartnersFirms();
        } catch (error) {
            console.error("Error deleting firm:", error);
            toast.error("Failed to delete firm");
        }
    };


    const handleViewExecutives = (rowData) => {
        setSelectedFirm(rowData);
        const executives = rowData.executives || [];
        setExecutiveList(executives);
        setShowViewDialog(true);
    };


    // Update Executive :
    const handleUpdateExecutive = async (executiveData) => {
        try {
            const response = await updateChannelPartnerExecutive(selectedFirm.id, executiveData.id, executiveData);
            toast.success("Executive updated successfully!");
            // refresh executives list
            setExecutiveList(prev =>
                prev.map(exec =>
                    exec.id === executiveData.id
                        ? { ...exec, ...executiveData }
                        : exec
                )
            );
            await fetchChannelPartnersFirms();
        } catch (error) {
            console.error("Error updating executive:", error);
            toast.error("Failed to update executive.");
        }
    };


    // delete Executive :
    const handleDeleteExecutive = async (executive) => {
        if (!executive?.id || !selectedFirm?.id) return;
        try {
            await deleteChannelPartnerExecutive(selectedFirm.id, executive.id);
            toast.success("Executive deleted successfully!");
            // update UI immediately
            setExecutiveList(prev =>
                prev.filter(exec => exec.id !== executive.id)
            );
            // refresh firms in background
            await fetchChannelPartnersFirms();
        } catch (error) {
            console.error("Error deleting executive:", error);
            toast.error("Failed to delete executive.");
        }
    };

    const handlePageChange = (page) => {
        setCurrentPage(page);
    };

    const handlePageSizeChange = (size) => {
        setNewPageSize(size);
        setCurrentPage(1); // reset to first page
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await getChannelPartnerFirm(currentPage, newPageSize, "", "");
                setChannelPartners(res.data?.pagedRecords || []);
                setTotalItems(res.data?.totalRecords || 0);
            } catch (err) {
                console.error("Fetch Error:", err);
            }
        };
        fetchData();
    }, [searchTerm, currentPage, newPageSize]);

    const handleCreateExecutive = async (executiveData) => {
        if (!selectedFirm?.id) return;
        try {
            const payload = {
                executiveName: executiveData.name,
                designation: executiveData.designation ?? "",
                phone: executiveData.phone ?? "",
                email: executiveData.email ?? "",
                zone: executiveData.zone ?? ""
            };
            await createChannelPartnerExecutive(selectedFirm.id, payload);
            toast.success("Executive added successfully!");
            // reload the firm again
            const resp = await getChannelPartnerFirm(currentPage, newPageSize, "", "");
            const updatedFirm = resp.data?.pagedRecords?.find(
                firm => firm.id === selectedFirm.id
            );
            setExecutiveList(updatedFirm?.executives || []);
            // also update main table
            setChannelPartners(resp.data?.pagedRecords || []);
        } catch (error) {
            console.error("Failed to add executive:", error);
            toast.error("Failed to add executive.");
        }
    };

    // UseEfeect for search and date filters:
    useEffect(() => {
        const delay = setTimeout(() => {
            setCurrentPage(0); // reset page on filter change
            fetchChannelPartnersFirms(0, newPageSize);
        }, 500); // debounce

        return () => clearTimeout(delay);
    }, [searchTerm, fromDate, toDate]);

    return (
        <div className="container my-2">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1">
                <div className={`tabs-container mb-2 ${isMobile ? "tabs-mobile" : "tabs-desktop"}`}>
                    <Tooltip title="Channel Partner" arrow>
                        <div className="tabs-clicked d-flex align-items-center">
                            <IconButton
                                color="primary"
                                className="tab-icon"
                                sx={{ color: "inherit" }}
                            >
                                <FaUsers size={20} />
                            </IconButton>
                            <span className="tab-label">
                                &nbsp;&nbsp;Channel Partner
                            </span>
                        </div>
                    </Tooltip>
                </div>
                <IconButton onClick={handleMenuOpen}>
                    <FaFileDownload size={20} color="#7C1034" />
                </IconButton>
                <Menu
                    anchorEl={anchorEl}
                    open={open}
                    onClose={handleMenuClose}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                    <MenuItem onClick={downloadChannelPartner}>
                        Channel Partner
                    </MenuItem>
                </Menu>
            </div>

            <div className="d-flex justify-content-between align-items-center flex-wrap mb-3">
                <Button
                    title="+ New CP Firm"
                    type="secondary"
                    onclick={() => {
                        setFormData(initialFormState);
                        setDialogMode("add");
                        setOpenDialog(true);
                    }}
                />
                <div className="auto-width">
                    <NavigationBar
                        setOpenDialog={setOpenDialog}
                        handleSearchInputChange={handleSearchInputChange}
                        newPageSize={newPageSize}
                        setNewPageSize={setNewPageSize}
                        getAndSetList={getAndSetList}
                        onStartDateChange={handleOnStartDateChange}
                        onEndDateChange={handleOnEndDateChange}
                        startDate={fromDate}
                        endDate={toDate}
                        onClearDates={handleClearFilters}
                    />
                </div>
            </div>


            <div className="mt-2 mb-5">
                <ChannelPartnerTable
                    data={channelPartners}
                    totalItems={totalItems}
                    pageSize={newPageSize}
                    currentPage={currentPage}
                    onPageChange={(page) => setCurrentPage(page)}
                    onPageSizeChange={(size) => setNewPageSize(size)}
                    onEdit={handleEditFirm}
                    onDelete={handleDeleteFirm}
                    onViewExecutives={handleViewExecutives}
                    refreshFirms={() => fetchChannelPartnersFirms()}
                />
            </div>

            <AddEditCPFirm
                open={openDialog}
                onClose={() => setOpenDialog(false)}
                formData={formData}
                setFormData={setFormData}
                onSubmit={dialogMode === "add" ? handleSubmitFirm : handleUpdateFirm}
                mode={dialogMode}
            />

            <ViewExecutives
                open={showViewDialog}
                onClose={() => setShowViewDialog(false)}
                executiveList={executiveList}
                onEdit={handleUpdateExecutive}
                onAdd={handleCreateExecutive}
                onDelete={handleDeleteExecutive}
                firmName={selectedFirm?.firmName}
                firmId={selectedFirm?.id}
            />

        </div>
    );
};

export default ChannelPartner;
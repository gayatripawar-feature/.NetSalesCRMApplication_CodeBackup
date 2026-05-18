import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Tooltip, IconButton, useMediaQuery, useTheme } from '@mui/material';
import { FaFileExcel, FaUpload, FaFileDownload, FaUsers } from "react-icons/fa";
import { toast } from "react-toastify";
import { Menu, MenuItem } from "@mui/material";
//Components
import NewLeads from '../../Sales/Lead/AddEditLeads/NewLeads.jsx';
import Button from '../../Constants/Button/index.jsx';
import Modal from '../../Constants/Modal/index.jsx';
import AddLeads from './AddEditLeads/AddLeads.jsx';
import NavigationBar from '../../Constants/navbar/index.jsx';
import SourceSalesReport from './ReportDownload/SourceSalesReport.jsx';
import PreviewReport from './ReportDownload/PreviewReport.jsx';
import { useSession } from '../../SessionContext.jsx';
// Helper functions for downloads and previews:
import { buildSourcePreview, handleDownloadExcelSource, buildSalesPreview, handleDownloadSalesPersonExcel } from './DownloadReportHelper.jsx';
// API calls:
import { fetchLeadsData, deleteLeadApi, createLead } from './API/LeadsApi.jsx';
// PDF & CSV Utilities:
import { generateLeadsPDF, downloadSampleCSV, handleFileUpload } from "./Utills/PDFUtills.jsx";
// Utillities:
import { getAssignedUserName, toUtcDateString } from "../../Constants/Utils/index";
import { salesIdToNameMap } from '../../Constants.jsx';
import "./index.css";
import useDebounce from "../../Constants/Hooks/useDebounce";
import {dateFetch} from "../../Constants/Utils/index";

// Tabs definition 
const sections = [
    { label: "All Leads", icon: <FaUsers size={20} /> },
    { label: "Sample Excel", icon: <FaFileExcel size={20} /> },
    { label: "Upload Excel", icon: <FaUpload size={20} /> },
];

const Leads = () => {
    // Responsive logic:
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
    const isTablet = useMediaQuery(theme.breakpoints.between('sm', 'md'));

    const { authenticated, name, id: userId, roles, groups } = useSession();
    // Counter for newly uploaded leads
    const [leadCounter, setLeadCounter] = useState(0);

    // Tab Active index:
    const [expandedSection, setExpandedSection] = useState(0);

    // Add Lead Form:
    const [showLeadForm, setShowLeadForm] = useState(false);

    // duplicate mobile no :
    const [showDuplicateModal, setShowDuplicateModal] = useState(false);
    const [duplicateDetails, setDuplicateDetails] = useState([]);

    // Report download & preview:
    const [openMonthModal, setOpenMonthModal] = useState(false);
    const [selectedReportType, setSelectedReportType] = useState("");
    const [selectedMonth, setSelectedMonth] = useState("");

    //preview: Controls month-wise reports:
    const [openPreviewModal, setOpenPreviewModal] = useState(false);
    const [previewData, setPreviewData] = useState({ weeks: [], table: [] });

    // search:
    const [searchTerm, setSearchTerm] = useState("");
    const debouncedSearch = useDebounce(searchTerm, 500);
    // Pagination :
    const [newPageSize, setNewPageSize] = useState(10);
    const [pagination, setPagination] = useState({
        page: 0,       // UI (0-based)
        size: 10,
        total: 0,
    });

    // Date filters for client-side filtering:
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");

    // State for dependent dropdowns
    const [firms, setFirms] = useState([]);
    const [executives, setExecutives] = useState([]);
    const [selectedFirm, setSelectedFirm] = useState("");
    const [selectedExecutive, setSelectedExecutive] = useState("");

    //download pdf:
    const [anchorEl, setAnchorEl] = useState(null);
    const open = Boolean(anchorEl);

    // File input reference for uploading CSV/Excel:
    const fileInputRef = useRef(null);

    // Data fetched from backend:
    const [inventoryData, setInventoryData] = useState([]);

    //  Load leads from backend :
    const loadLeads = useCallback(async () => {
        try {
            
            const { page, size } = pagination;
            let startDate = fromDate ? dateFetch(fromDate) : "";
            let endDate = toDate ? dateFetch(toDate) : "";
            const data = await fetchLeadsData(page, size, startDate, endDate,"", debouncedSearch, "");
            const leads = (data.pagedRecords || []).map(lead => ({
                ...lead,
                assignedToName: getAssignedUserName(lead),
            }));
            setInventoryData(leads);
            setPagination(prev => ({
                ...prev,
                total: data.totalRecords || 0,
            }));
        } catch (error) {
            console.error("Pagination fetch failed:", error);
            setInventoryData([]);
            setPagination(prev => ({ ...prev, total: 0 }));
        }
    },[pagination.page, pagination.size, userId, authenticated, toDate, debouncedSearch]);

    useEffect(() => {
            if (!userId || !authenticated) return;
            // avoid duplicate call on initial empty debounce
            if (searchTerm && debouncedSearch === "") return;
            loadLeads();        
    }, [loadLeads]);

    //  Tab Click logic
    const handleToggleSection = (index) => {
        if (index === 1) {
            downloadSampleCSV();
            setExpandedSection(index);
            return;
        }
        if (index === 2) {
            if (fileInputRef.current) fileInputRef.current.click();
            setExpandedSection(index);
            return;
        }
        // For the first tab (Display Leads) — show its content
        setExpandedSection(index);
        setShowFileInput(false);
    };

    // delete a lead:
    const handleDelete = async (leadId) => {
        const success = await deleteLeadApi(leadId);
        if (success) {
            setInventoryData(inventoryData.filter((lead) => lead.id !== leadId));
            toast.success("Lead deleted successfully!", {
                position: "top-right",
                autoClose: 3000,
            });
        }
    };

    // Download leads as PDF
    const handleDownloadPDFLeads = () => {
        generateLeadsPDF(inventoryData);
    };

    // After creating a lead, reload first page
    const handleLeadCreated = async () => {
        setPagination(prev => ({ ...prev, page: 0 }));
        // reload leads immediately
        await loadLeads();
    };

    // Search & Date filter :
    const handleSearchInputChange = (e) => {
        const val = e?.target?.value ?? "";
        setSearchTerm(val); // only handle search
    };

    const getAndSetList = () => {
        setPagination(prev => ({
            ...prev,
            page: 0,                 // reset to first page
            size: Number(newPageSize) || prev.size,
        }));
    };

const handleClosePreview = () => {
        setOpenPreviewModal(false);
        setPreviewData({ weeks: [], table: [] });
        setSelectedMonth(null);
        setSelectedReportType(null);
    };

    const handleClearFilters = () => {
        setFromDate("");
        setToDate("");
        setPagination(prev => ({ ...prev, page: 0 }));
    };

    // PDF download menu 
    const handleMenuOpen = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setAnchorEl(null);
    };
    const handlePageChange = (newPage) => {
        setPagination(prev => ({ ...prev, page: newPage }));
    };

    // Reset pagination when page size changes
    useEffect(() => {
        setPagination(prev => ({
            ...prev,
            size: Number(newPageSize) || prev.size,
            page: 0, // reset to first page on size change
        }));
    }, [newPageSize]);

    // For preview reports :
    useEffect(() => {
        if (!selectedReportType || !selectedMonth) {
            setPreviewData({ weeks: [], table: [] });
            setOpenPreviewModal(false);
            return;
        }
        let preview;
        if (selectedReportType === "sourcewise") {
            preview = buildSourcePreview(selectedMonth, inventoryData);
        }
        if (selectedReportType === "salespersonwise") {
            preview = buildSalesPreview(
                selectedMonth,
                inventoryData,
                salesIdToNameMap
            );
        }
        // Force new reference (important!)
        setPreviewData({
            weeks: [...preview.weeks],
            table: [...preview.table],
        });
        setOpenPreviewModal(true);
        setOpenMonthModal(false);
    }, [selectedReportType, selectedMonth, inventoryData]);

    useEffect(() => {
        const delay = setTimeout(() => {
            setPagination(prev => ({
                ...prev,
                page: 0
            }));
        }, 500);

        return () => clearTimeout(delay);
    }, [searchTerm]);

    return (
        <>
            <div className="container my-2">
                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1">
                    <div className={`tabs-container mb-2 ${isMobile ? "tabs-mobile" : "tabs-desktop"}`}>
                        {sections.map((section, index) => (
                            <Tooltip key={section.label} title={section.label} arrow>
                                <div
                                    className={expandedSection === index ? "tabs-clicked d-flex align-items-center" : "tabs d-flex align-items-center"}
                                    onClick={() => handleToggleSection(index)}
                                >
                                    <IconButton
                                        color="primary"
                                        className='tab-icon'
                                        sx={{ color: 'inherit' }}
                                    >
                                        {section.icon}
                                    </IconButton>
                                    <span className="tab-label" >
                                        &nbsp;&nbsp;{section.label}
                                    </span>
                                </div>
                            </Tooltip>
                        ))}
                    </div>
                    <IconButton onClick={handleMenuOpen} >
                        <FaFileDownload size={20} color="#7C1034" />
                    </IconButton>
                    <Menu
                        anchorEl={anchorEl}
                        open={open}
                        onClose={handleMenuClose}
                        anchorOrigin={{ vertical: 'bottom', horizontal: 'right', }}
                        transformOrigin={{ vertical: 'top', horizontal: 'right', }}
                    >
                        <MenuItem onClick={() => { handleDownloadPDFLeads(); handleMenuClose(); }}  > All Leads</MenuItem>
                        <MenuItem onClick={() => { downloadSampleCSV(); handleMenuClose(); }} > Sample Excel  </MenuItem>
                    </Menu>

                    <input type="file" accept=".csv, .xlsx"
                        ref={fileInputRef}
                        className="hidden-file-input"
                        onChange={(e) =>
                            handleFileUpload({
                                e,
                                inventoryData,
                                setInventoryData,
                                leadCounter,
                                setLeadCounter,
                                loadLeads,
                                setPagination,
                                setDuplicateDetails,
                                setShowDuplicateModal,
                            })
                        }
                    />
                </div>
                <div className="content-container mt-1">
                    <div className={`lead-header-wrapper ${isMobile ? "lead-header-mobile" : "lead-header-desktop"}`} >
                        <div className={`lead-button-group ${isMobile ? "lead-button-mobile" : "lead-button-desktop"}`}>
                            <Button
                                title="+ New Lead"
                                type="secondary"
                                onclick={() => setShowLeadForm(true)}
                                className={isMobile ? "full-width-btn" : ""}
                            />
                            <Button
                                title={isMobile ? 'Excel' : 'Download Monthwise Report'}
                                type="secondary"
                                onclick={() => setOpenMonthModal(true)}
                                className={isMobile ? "full-width-btn" : ""}
                            />
                        </div>
                        <div className={isMobile ? "nav-mobile" : "nav-desktop"}>
                            <NavigationBar
                                setShowLeadForm={setShowLeadForm}
                                handleSearchInputChange={handleSearchInputChange}
                                newPageSize={newPageSize}
                                setNewPageSize={setNewPageSize}
                                getAndSetList={getAndSetList}
                                onStartDateChange={(date) => setFromDate(toUtcDateString(date))}
                                onEndDateChange={(date) => setToDate(toUtcDateString(date))}
                                startDate={fromDate}
                                endDate={toDate}
                                onClearDates={handleClearFilters}
                                showDateFilters={true}
                            />
                        </div>
                    </div>
                    <div className="mt-2 mb-5">
                        {/* Leads table */}
                        <NewLeads
                            rowData={inventoryData}
                            getAssignedUserName={getAssignedUserName}
                            handleDelete={handleDelete}
                            fetchLeadsData={fetchLeadsData}
                            setInventoryData={setInventoryData}
                            loadLeads={loadLeads}
                            isLoading={false}
                            isMobile={isMobile}
                            isTablet={isTablet}
                            page={pagination.page}
                            pageSize={pagination.size}
                            totalItems={pagination.total}
                            onPageChange={handlePageChange}

                            salesExecutives={salesIdToNameMap}
                        />
                    </div>
                    {/* Add Lead Form Modal - always rendered as overlay */}
                    <AddLeads
                        open={showLeadForm}
                        onClose={(event, reason) => {
                            if (reason === "backdropClick") return; //  Prevent closing on outside click
                            if (reason === "escapeKeyDown") return; //  Prevent closing on ESC key
                            setShowLeadForm(false);
                        }}
                        createLead={createLead}
                        inventoryData={inventoryData}
                        setInventoryData={setInventoryData}
                        loadLeads={loadLeads}
                        handleLeadCreated={handleLeadCreated}
                        disableEscapeKeyDown
                        fullWidth
                        maxWidth="md"
                        fullScreen={isMobile}
                    />
                </div>



                {/* Duplicate mobile number modal */}
                <Modal
                    isOpen={showDuplicateModal}
                    headerOverride
                    header={<h6>Duplicate Mobile Numbers Found</h6>}
                    onCancel={() => setShowDuplicateModal(false)}
                    cancelText="OK"
                >
                    <p>The following mobile numbers already exist:</p>
                    {duplicateDetails?.map((lead, idx) => (
                        <div key={idx} className="duplicate-lead-item">
                            <div><strong>Lead ID:</strong> {lead.id || "-"}</div>
                            <div><strong>Name:</strong> {lead.name || "-"}</div>
                            <div><strong>Source:</strong> {lead.source || "-"}</div>
                            {lead.sourceDetails &&
                                lead.sourceDetails !== "-" &&
                                lead.sourceDetails !== "null" &&
                                lead.sourceDetails !== "undefined" &&
                                lead.sourceDetails.trim() !== "" && (
                                    <div>
                                        <strong>Source Details:</strong> {lead.sourceDetails}
                                    </div>
                                )}
                        </div>
                    ))}
                </Modal>

                {/* Monthwise report modal */}
                <SourceSalesReport
                    open={openMonthModal}
                    onClose={() => setOpenMonthModal(false)}
                    selectedReportType={selectedReportType}
                    setSelectedReportType={setSelectedReportType}
                    selectedMonth={selectedMonth}
                    setSelectedMonth={setSelectedMonth}

                />
                {/* preview  modal*/}
                <PreviewReport
                    open={openPreviewModal}
                    onClose={handleClosePreview}
                    selectedReportType={selectedReportType}
                    selectedMonth={selectedMonth}
                    previewData={previewData}
                    handleDownloadExcelSource={(month) =>
                        handleDownloadExcelSource(month, inventoryData)
                    }
                    handleDownloadSalesPersonExcel={(month) =>
                        handleDownloadSalesPersonExcel(
                            month,
                            inventoryData,
                            salesIdToNameMap
                        )
                    }
                />
            </div>
        </>
    );
};

export default Leads;
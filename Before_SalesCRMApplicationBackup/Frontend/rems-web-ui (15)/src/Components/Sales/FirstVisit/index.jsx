import { useState, useEffect, useCallback } from "react";
import { FaFileDownload } from "react-icons/fa";
import { Menu, MenuItem, IconButton } from "@mui/material";
import "./index.css";
import EnquiriesTable from "../../Sales/FirstVisit/EnquiriesTables/EnquiriesTable.jsx";
import LostEnquiriesTable from "../../Sales/FirstVisit/EnquiriesTables/LostEnquiriesTable.jsx";
import AddNewEnquiry from "../../Sales/FirstVisit/EnquiriesTables/AddEditEnquiries/AddNewEnquiry.jsx";
import EditFollowUp from "./EnquiriesTables/AddEditEnquiries/EditFollowUp.jsx";
import NavigationBar from "../../Constants/navbar/index.jsx";
import { toast } from "react-toastify";
import Button from "../../Constants/Button/index.jsx";
import { FaUsers } from "react-icons/fa";
import { useSession } from "../../SessionContext.jsx";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import { getLostEnquiries, getEnquiries, addFollowUp } from "./Api/HelperApi.jsx";
import { generatePDF, pdfConfigs } from "./Utills/PDFUtills.jsx";
import {toUtcDateString} from "../../Constants/Utils/index";
import useDebounce from "../../Constants/Hooks/useDebounce";
import {dateFetch} from "../../Constants/Utils/index";
import { VISIT_LOST_STATUS_LIST } from "../../Constants.jsx";
import { de } from "date-fns/locale";

const tabs = [
    { id: "All Visits", name: "  All Visits ", icon: <FaUsers size={20} /> },
    { id: "Lost Visits", name: "Lost Visits", icon: <CancelOutlinedIcon size={20} /> },
];
const labelToIndex = {
    "All Visits": 0,
    "Lost Visits": 1,
};

const FirstVisits = () => {
    const [expandedSection, setExpandedSection] = useState(0);
    // Local state to hold fetched data
    const [enquiries, setEnquiries] = useState([]);
    const [lostData, setLostData] = useState([]);
    const [isEnquiryGridLoading, setIsEnquiryGridLoading] = useState(false);
    // Simple cache flags to avoid redundant network calls
    const [showFirmForm, setShowFirmForm] = useState(false);
    const [showFollowUpForm, setShowFollowUpForm] = useState(false);
    const [editItem, setEditItem] = useState(null);
    const [searchTerm, setSearchTerm] = useState("");
    const [newPageSize, setNewPageSize] = useState(10);
    const [lostPageSize, setLostPageSize] = useState(10);
    const [currentPage, setCurrentPage] = useState(0);
    const [enquiryTotalItems, setEnquiryTotalItems] = useState(0);
    const [lostCurrentPage, setLostCurrentPage] = useState(0);
    const [lostTotalItems, setLostTotalItems] = useState(0);
    const [isLostGridLoading, setIsLostGridLoading] = useState(false);
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const { id: userId, name: userName, authenticated } = useSession() || {};
    const menuOpen = Boolean(menuAnchorEl);
    const debouncedSearch = useDebounce(searchTerm, 500);

    useEffect(() => {
        setCurrentPage(0);
        setLostCurrentPage(0);
    }, [debouncedSearch]);
    
    const fetchLostEnquiries = useCallback(async () => {
        let startDate = fromDate ? dateFetch(fromDate) : "";
        let endDate = toDate ? dateFetch(toDate) : "";
        setIsLostGridLoading(true);
        const { records, total } = await getLostEnquiries(lostCurrentPage + 1, lostPageSize, debouncedSearch, userId, VISIT_LOST_STATUS_LIST, startDate, endDate);
        setLostData(records);
        setLostTotalItems(total);
        setIsLostGridLoading(false);
    }, [lostCurrentPage, lostPageSize, toDate, debouncedSearch]);

    const fetchEnquiries = useCallback(async () => {
        let startDate = fromDate ? dateFetch(fromDate) : "";
        let endDate = toDate ? dateFetch(toDate) : "";
        setIsEnquiryGridLoading(true);
        const { records, total } = await getEnquiries(currentPage + 1, newPageSize, debouncedSearch, userId, "", startDate, endDate);
        setEnquiries(records);
        setEnquiryTotalItems(total);
        setIsEnquiryGridLoading(false);
    }, [currentPage, newPageSize, toDate, debouncedSearch]);

    //Call function based on expanded section
   useEffect(() => {
        if (!userId || !authenticated) return;
        // avoid duplicate call on initial empty debounce
        if (searchTerm && debouncedSearch === "") return;
            if (expandedSection === 0) {
                fetchEnquiries();
            } else if (expandedSection === 1) {
                fetchLostEnquiries();
            }
    }, [expandedSection, fetchEnquiries, fetchLostEnquiries]);

    const handleEnquiryPageChange = async (page) => {
        setCurrentPage(page);      
    };

    const handleLostPageChange = async (page) => {
        setLostCurrentPage(page);        
    };     

    // Handle tab change: re-fetch only active tab
    const handleTabClick = (index) => {        
        setExpandedSection(index);      
    };

    // Navbar handlers
    const handleSearchInputChange = (e) => {
        const val = e?.target?.value ?? e ?? "";
        setSearchTerm(String(val));        
    };

    const getAndSetList = () => {
        if (expandedSection === 0) {
            fetchEnquiries();
        } else if (expandedSection === 1) {
            fetchLostEnquiries();
        }
    };

    const handleDownloadPDF_Visits = () => generatePDF(enquiries, pdfConfigs.visits);
    const handleDownloadPDF_Lost = () => generatePDF(lostData, pdfConfigs.lost);

    const handleMenuOpen = (event) => {
        setMenuAnchorEl(event.currentTarget);
    };

    const handleMenuClose = () => {
        setMenuAnchorEl(null);
    };

    const handleEdit = (item) => {
        setEditItem(item || null);
        setShowFirmForm(true);
    };

    const handleFollowupClick = (item) => {
        if (!item) return;
        const engagements = item.enquiryEnagagements || [];
        //  get latest engagement by assignedDate
        const latestEngagement = engagements.length
            ? [...engagements].sort(
                (a, b) => new Date(b.assignedDate) - new Date(a.assignedDate)
            )[0]
            : null;
        setEditItem({
            ...item,
            //  flatten latest follow-up values
            status: latestEngagement?.status ?? "",
            visitType: latestEngagement?.type ?? "",
            remark: latestEngagement?.remarks ?? "",
            nextFollowUpDate: latestEngagement?.nextFollowUpDate ?? "",
            nextVisitScheduledDate: latestEngagement?.nextVisitScheduledDate ?? "",
        });
        setShowFollowUpForm(true);
    };

    const handleFollowUpSubmit = async (formData) => {
        try {
            // Map formData to API payload shape
            const payload = {
                enquiryId: editItem?.id ?? 0,
                status: formData.status,
                type: formData.visitType,
                remarks: formData.remark,
                nextFollowUpDate: formData.nextFollowUp ? toUtcDateString(formData.nextFollowUp) : null,
                lastVisitDate: new Date().toISOString(),
                lastUpdatedDate: new Date().toISOString(),
                nextVisitScheduledDate: formData.visitScheduledDate ? toUtcDateString(formData.visitScheduledDate) : null,
                assignedDate: new Date().toISOString(),
                assignedTo: userId,
                assignedBy: userId
            };

            // POST follow-up engagement via helper
            await addFollowUp(editItem?.id, payload);
            toast.success("Follow-up added successfully", {
                position: "top-right",
                autoClose: 3000,
            });
            await fetchEnquiries();
            await fetchLostEnquiries(0, newPageSize, searchTerm);
            setShowFollowUpForm(false);
            setEditItem(null);
        } catch (e) {
            console.error("Follow up update failed:", e);
        }
    };

    const handleClearFilters = () => {
        setFromDate("");
        setToDate("");
        if (expandedSection === 0) setCurrentPage(0);
        else setLostCurrentPage(0);    
    };

    return (
        <div className="container my-2">
            <div className="d-flex flex-md-row flex-column justify-content-between align-items-center w-100">
                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1 w-100">
                    {/* Tabs Header */}
                    <div className="tabs-container">
                        {tabs.map((tab) => (
                            <div
                                key={tab.id}
                                className={tab.id === tabs[expandedSection].id ? "tabs-clicked" : "tabs"}
                                onClick={() => handleTabClick(labelToIndex[tab.id])}
                            >
                                {tab.icon}
                                {tab.name}
                            </div>
                        ))}
                    </div>
                </div>

                <IconButton onClick={handleMenuOpen}>
                    <FaFileDownload size={24} color="#7C1034" />
                </IconButton>
                <Menu
                    anchorEl={menuAnchorEl}
                    open={menuOpen}
                    onClose={handleMenuClose}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                    <MenuItem onClick={() => { handleDownloadPDF_Visits(); handleMenuClose(); }}>
                        All Visits
                    </MenuItem>

                    <MenuItem onClick={() => { handleDownloadPDF_Lost(); handleMenuClose(); }}>
                        Lost Visits
                    </MenuItem>

                </Menu>
            </div>

            <div className="header-container">
                <div className="header-left">
                    {expandedSection === 0 &&
                        <Button
                            title="+ New Visit"
                            type="secondary"
                            onclick={setShowFirmForm}
                            className="auto-width"
                        />
                    }
                </div>
                <div className="auto-width">
                    <NavigationBar
                        setShowFirmForm={setShowFirmForm}
                        handleSearchInputChange={handleSearchInputChange}
                        newPageSize={newPageSize}
                        setNewPageSize={setNewPageSize}
                        getAndSetList={getAndSetList}
                        startDate={fromDate}
                        endDate={toDate}
                        onStartDateChange={(date) => setFromDate(toUtcDateString(date))}
                        onEndDateChange={(date) => setToDate(toUtcDateString(date))}
                        onClearDates={handleClearFilters}
                        showDateFilters={true}
                    />
                </div>
            </div>
            {expandedSection === 0 && (
                <>
                    <EnquiriesTable
                        paginationMode="server"
                        currentPage={currentPage}
                        totalItems={enquiryTotalItems}
                        pageSize={newPageSize}
                        data={enquiries}
                        loading={isEnquiryGridLoading}
                        onPageChange={handleEnquiryPageChange}
                        handleEdit={handleEdit}
                        handleFollowupClick={handleFollowupClick}
                    />
                    <AddNewEnquiry
                        open={showFirmForm}
                        onClose={() => { setShowFirmForm(false); setEditItem(null); }}
                        onSuccess={() => fetchEnquiries(currentPage, newPageSize, searchTerm)}
                        initialData={editItem}
                    />
                    <EditFollowUp
                        open={showFollowUpForm}
                        onClose={() => setShowFollowUpForm(false)}
                        initialData={editItem}
                        onSubmit={handleFollowUpSubmit}
                    />
                </>
            )}
            {expandedSection === 1 && (

                <LostEnquiriesTable
                    paginationMode="server"
                    currentPage={lostCurrentPage}
                    totalItems={lostTotalItems}
                    pageSize={newPageSize}
                    data={lostData}
                    isLoading={isLostGridLoading}
                    onPageChange={handleLostPageChange}
                />
            )}
        </div>
    );
};

export default FirstVisits;
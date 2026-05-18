import { useState, useEffect, useCallback } from "react";
import { useMediaQuery, useTheme, Box } from "@mui/material";
import { FaFileDownload } from "react-icons/fa";
import { toast, ToastContainer } from 'react-toastify';
import { Menu, MenuItem, IconButton } from "@mui/material";
// Components :
import NavigationBar from "../../Constants/navbar/index.jsx";
import { handleDownloadPDFLost, handleDownloadPDFPending, handleDownloadPDFUndefined, handleDownloadPDFVisit, handleDownloadPDFAllFollowUps } from "./Utills/PDFUtills.jsx";
import { useSession } from "../../SessionContext.jsx";
// TAB_CONFIG map of tab → API function
import { TAB_CONFIG } from "./Utills/TabConfig.jsx";
// Tables :
import UndefinedTable from "./LeadsFollowupTable/UndefinedTable.jsx";
import PendingFollowuptable from "./LeadsFollowupTable/PendingFollowuptable.jsx";
import LostLeadsTable from "./LeadsFollowupTable/LostLeadsTable.jsx";
import AllFollowUpsTable from "./LeadsFollowupTable/AllFollowUpsTable.jsx";
import VisitScheduled from "./LeadsFollowupTable/VisitScheduled.jsx";
// Icons:
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import { FaUsers } from "react-icons/fa";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';
import "./index.css";
import {toUtcDateString} from "../../Constants/Utils/index";
import useDebounce from "../../Constants/Hooks/useDebounce";
import {TAB_STATUS_MAP} from "../../Constants";
import {dateFetch} from "../../Constants/Utils/index";

// Tabs: 
const sections = [
    { label: "All Follow Ups", icon: <FaUsers size={20} /> },
    { label: "Pending Follow Up", icon: <PendingActionsIcon size={20} /> },
    { label: "Undefined", icon: <HelpOutlineIcon size={20} /> },
    { label: "Visit Scheduled", icon: <EventAvailableIcon size={20} /> },
    { label: "Lost Leads", icon: <CancelOutlinedIcon size={20} /> },
];

const LeadsFollowUp = () => {
    // responsive:
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const isTablet = useMediaQuery(theme.breakpoints.between("sm", "md"));
    // Leads data :
    const [leads, setLeads] = useState([]);                      // raw api data
    const [filteredLeads, setFilteredLeads] = useState([]);      // filtered view
    // tab index
    const [expandedSection, setExpandedSection] = useState(0);
    // API + pagination key
    const [selectedTab, setSelectedTab] = useState("AllFollowUps");
    // search and date filters:
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    // selectedLead state:
    const [selectedLead, setSelectedLead] = useState(null);
    const [showFollowUpForm, setShowFollowUpForm] = useState(false);
    const { id: userId, name: userName, authenticated } = useSession() || {};

    // pageSizeInput state ( raw input value):
    const [pageSizeInput, setPageSizeInput] = useState({
        AllFollowUps: "10",
        pendingfollowup: "10",
        undefined: "10",
        visit: "10",
        lost: "10",
    });
    const debouncedSearch = useDebounce(searchTerm, 500);

    // Download pdf:
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    
    // Pagination (Tab wise):
    const [pagination, setPagination] = useState({
        AllFollowUps: { page: 0, size: 10, total: 0 },
        pendingfollowup: { page: 0, size: 10, total: 0 },
        undefined: { page: 0, size: 10, total: 0 },
        visit: { page: 0, size: 10, total: 0 },
        lost: { page: 0, size: 10, total: 0 },
    });
    const { page, size } = pagination[selectedTab];    
    
    const status = TAB_STATUS_MAP?.[selectedTab] ?? null;

    // Fetches leads for the current tab using logged-in user info and pagination, and updates table data
    const loadLeads = useCallback(async () => {
        if (!userId || !authenticated) return;
        try {
            const configFn = TAB_CONFIG[selectedTab];
            if (!configFn) return;
            
            const pageConfig = pagination[selectedTab];
            let fromDate = startDate ? dateFetch(startDate) : "";
            let toDate = endDate ? dateFetch(endDate) : "";
            const { data, total } = await configFn({
                userId,
                authenticated,
                userName,
                pageNumber: pageConfig.page + 1,
                pageSize: pageConfig.size,
                fromDate,
                toDate,
                status: status,
                debouncedSearch
            });
            setLeads(data);
            setPagination(p => ({
                ...p,
                [selectedTab]: {
                    ...p[selectedTab],
                    total
                }
            }));
        } catch (err) {
            console.error(err);
        }
    },[selectedTab, page, size, userId, authenticated, endDate, status, debouncedSearch]);    

    useEffect(() => {
        if (!userId || !authenticated) return;
        // avoid duplicate call on initial empty debounce
        if (searchTerm && debouncedSearch === "") return;
        loadLeads();        
    }, [loadLeads]);

    const menuOpen = Boolean(menuAnchorEl);

    const handleToggleSection = (index) => {
        setExpandedSection(index);
        const tabMap = ["AllFollowUps", "pendingfollowup", "undefined", "visit", "lost"];
        const tab = tabMap[index];
        setSelectedTab(tab);
        // RESET state immediately
        setLeads([]);
        setFilteredLeads([]);
        setPagination(prev => ({
            ...prev,
            [tab]: { ...prev[tab], page: 0 }
        }));
    };

    const filteredRecords = leads;

    const handlePageChange = (newPage) => {
        setPagination(prev => ({
            ...prev,
            [selectedTab]: { ...prev[selectedTab], page: newPage }
        }));
    };

    const handlePageSizeChange = (newSize) => {
        const size = newSize && newSize > 0 ? newSize : 10;
        setPagination(prev => ({
            ...prev,
            [selectedTab]: { ...prev[selectedTab], size: newSize, page: 0 }
        }));
        //loadLeads();
    };

    const handleSelectLead = (lead) => {
        //console.log("Selected lead:", lead);
    };

    return (
        <div className="container my-0">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-0 w-100">
                <div className={`tabs-container ${isMobile ? "tabs-mobile" : "tabs-desktop"}`}>
                    {sections.map((section, index) => (
                        <div
                            key={index}
                            className={`followup-tab ${index === expandedSection ? "tabs-clicked" : "tabs"}`}
                            onClick={() => handleToggleSection(index)}>
                            {section.icon}
                            <span>{section.label}</span>
                        </div>
                    ))}
                </div>

                <IconButton onClick={(e) => setMenuAnchorEl(e.currentTarget)}>
                    <FaFileDownload size={24} color="#7C1034" />
                </IconButton>
                <Menu
                    anchorEl={menuAnchorEl}
                    open={menuOpen}
                    onClose={() => setMenuAnchorEl(null)}
                >
                    {/* Download Handler */}
                    {sections.map((section, index) => {
                        const tabMap = ["AllFollowUps", "pendingfollowup", "undefined", "visit", "lost"];
                        const currentTab = tabMap[index];
                        const downloadHandlers = {
                            AllFollowUps: handleDownloadPDFAllFollowUps,
                            pendingfollowup: handleDownloadPDFPending,
                            undefined: handleDownloadPDFUndefined,
                            visit: handleDownloadPDFVisit,
                            lost: handleDownloadPDFLost
                        };
                        return (
                            <MenuItem
                                key={currentTab}
                                onClick={async () => {
                                    setMenuAnchorEl(null);
                                    try {
                                        const configFn = TAB_CONFIG[currentTab];
                                        if (!configFn) return;
                                        const res = await configFn({
                                            userId,
                                            authenticated,
                                            userName,
                                            pageNumber: 1,
                                            pageSize: 5000,
                                            status
                                        });
                                        // Check if data is nested inside res.data or if res is the array
                                        const dataToDownload = res?.data || (Array.isArray(res) ? res : []);
                                        if (!dataToDownload || dataToDownload.length === 0) {
                                            toast.warning(`No records found for ${section.label}.`);
                                            return;
                                        }
                                        downloadHandlers[currentTab](dataToDownload);
                                    } catch (err) {
                                        console.error("Download Error:", err);
                                        toast.error("Failed to generate PDF");
                                    }
                                }}
                            >
                                {section.label}
                            </MenuItem>
                        );
                    })}
                </Menu>
            </div>
            {/* Filter Bar Container */}
            <Box className={` filter-bar `} >
                <Box>
                    <NavigationBar
                        handleSearchInputChange={(e) => setSearchTerm(e.target.value)}
                        newPageSize={pageSizeInput[selectedTab]}
                        setNewPageSize={(val) => {
                            setPageSizeInput(prev => ({ ...prev, [selectedTab]: val }));
                            const validatedSize = !val || val <= 0 ? 10 : Number(val);
                            setPagination(prev => {
                                const oldPage = prev[selectedTab].page;
                                const oldSize = prev[selectedTab].size;
                                const firstRowIndex = oldPage * oldSize;
                                const newPage = Math.floor(firstRowIndex / validatedSize);
                                return {
                                    ...prev,
                                    [selectedTab]: {
                                        ...prev[selectedTab],
                                        size: validatedSize,
                                        page: newPage
                                    }
                                };
                            });
                        }}
                        getAndSetList={loadLeads}
                        startDate={startDate}
                        endDate={endDate}
                        onStartDateChange={(date) => setStartDate(toUtcDateString(date))}
                        onEndDateChange={(date) => setEndDate(toUtcDateString(date))}
                        onClearDates={() => {
                            setStartDate(null);
                            setEndDate(null);
                        }}
                        showDateFilters={true}
                    />
                </Box>
            </Box>
            {
                expandedSection === 0 && selectedTab === "AllFollowUps" && (
                    <div className="content-container">
                        <div>
                            <AllFollowUpsTable
                                data={filteredRecords}
                                currentPage={pagination.AllFollowUps.page}
                                pageSize={pagination.AllFollowUps.size}
                                totalItems={pagination.AllFollowUps.total}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                            />
                        </div>
                    </div>
                )
            }
            {
                expandedSection === 1 && selectedTab === "pendingfollowup" && (
                    <div className="content-container ">
                        <div className="">
                            <PendingFollowuptable
                                data={filteredRecords}
                                currentPage={pagination.pendingfollowup.page}
                                pageSize={pagination.pendingfollowup.size}
                                totalRecords={pagination.pendingfollowup.total}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                                onSelectLead={handleSelectLead}
                                isMobile={isMobile}
                                isTablet={isTablet}
                                refreshLeads={loadLeads}
                            />
                        </div>
                    </div>
                )
            }
            {
                expandedSection === 2 && selectedTab === "undefined" && (
                    <div className="content-container ">
                        <div className="">
                            <UndefinedTable
                                data={filteredRecords}
                                isMobile={isMobile}
                                isTablet={isTablet}
                                currentPage={pagination.undefined.page}
                                pageSize={pagination.undefined.size}
                                totalItems={pagination.undefined.total}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                            />
                        </div>
                    </div>
                )
            }
            {
                expandedSection === 3 && selectedTab === "visit" && (
                    <div className="content-container ">
                        <div className="">
                            <VisitScheduled
                                data={filteredRecords}
                                currentPage={pagination.visit.page}
                                pageSize={pagination.visit.size}
                                totalItems={pagination.visit.total}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                                isMobile={isMobile}
                                isTablet={isTablet}
                                refreshLeads={loadLeads}
                            />
                        </div>
                    </div>
                )
            }
            {
                expandedSection === 4 && selectedTab === "lost" && (
                    <div className="content-container">
                        <div>
                            <LostLeadsTable
                                data={filteredRecords}
                                currentPage={pagination.lost.page}
                                pageSize={pagination.lost.size}
                                totalItems={pagination.lost.total}
                                onPageChange={handlePageChange}
                                onPageSizeChange={handlePageSizeChange}
                                isLoading={false}
                                isMobile={isMobile}
                                isTablet={isTablet}
                                setShowFollowUpForm={setShowFollowUpForm}
                                setSelectedLead={setSelectedLead}
                                selectedLead={selectedLead}
                                showFollowUpForm={showFollowUpForm}
                                refreshLeads={loadLeads}
                            />
                        </div>
                    </div>
                )
            }
            <ToastContainer />
        </div >
    );
};

export default LeadsFollowUp;

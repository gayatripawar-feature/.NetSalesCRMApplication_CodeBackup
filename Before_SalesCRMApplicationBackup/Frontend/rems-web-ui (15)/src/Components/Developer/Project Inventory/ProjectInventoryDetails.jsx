import { useState, useEffect, useCallback } from 'react';
import NavigationBar from "../../Constants/navbar/index";
import ProjectInventoryTable from './ProjectInventoryTable';
import { Link } from 'react-router-dom';
import Button from "../../Constants/Button/index";
import { getPropertyAPI} from "../../BaseCommunication/action";

const sections = [{ id: "projectInventoryDetails", name: "Project Inventory Details", label: "Project Inventory Details"}];
const labelToIndex = {"Project Inventory Details": 0};

const ProjectInventoryDetails = () => {
    const [expandedSection, setExpandedSection] = useState(0);
    const [searchTerm, setSearchTerm] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [loaded, setLoaded] = useState({ projectInventoryDetails: false });
    const [currentPage, setCurrentPage] = useState(1);
    const [totalItems, setTotalItems] = useState(0);    
    const [rowsPerPage, setRowsPerPage] = useState(5);      
    const [filteredData, setFilteredData] = useState([]);
    const [newPageSize, setNewPageSize] = useState(10);
    const [isGridLoading, setIsGridLoading] = useState(false); 
    const [projectList, setProjectList] = useState([]);
   
    // Refetch when page size changes; reset to first page
    useEffect(() => {     
        fetchProjectInventoryDetails(currentPage, newPageSize, searchTerm);  
    }, [currentPage, newPageSize, searchTerm]);

    // Initialize filtered data
    useEffect(() => {
        setFilteredData(projectList);        
    }, [projectList]);  
    
    const fetchProjectInventoryDetails = async (page = currentPage, pageSize = newPageSize, search = searchTerm) => {

            setIsGridLoading(true);

            try {
            const data = await getPropertyAPI(page + 1, pageSize, search, "");
            //const data = await response.json();

            const propertyList = Array.isArray(data) ? data : [];

            setProjectList(propertyList);
            setTotalItems(propertyList.length);

            } catch (error) {
            console.error("Error fetching properties:", error);
            setProjectList([]);
            setTotalItems(0);
            } finally {
            setIsGridLoading(false);
            }

    };
    //console.log("projectList =", projectList);

    // Navbar handlers
    const handleSearchInputChange = (e) => {
        const val = e?.target?.value ?? e ?? "";
        setSearchTerm(String(val));
        // Reset all page states on search
        setCurrentPage(0);
    };

    const getAndSetList = async () => {
        if (expandedSection === 0) {
            //await fetchProjectInventoryDetails(currentPage, newPageSize, searchTerm);
        }
    };

    // Pagination handlers
    const handlePageChange = async (page) => {
        setCurrentPage(page);        
    };

    // Handle date filter changes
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
        setCurrentPage(0);
    };

    // Pagination calculations
    const totalEntries = filteredData.length;
    const totalPages = Math.ceil(totalEntries / rowsPerPage);
    const startEntry = totalEntries === 0 ? 0 : currentPage * rowsPerPage + 1;
    const endEntry = Math.min((currentPage + 1) * rowsPerPage, totalEntries);
    const paginatedData = filteredData.slice(
        currentPage * rowsPerPage,
        (currentPage + 1) * rowsPerPage
    );
    
    // Handle tab change: re-fetch only active tab
    // const handleTabClick = async (index) => {
    //     if (expandedSection === index) return;

    //     setExpandedSection(index);
    
    //     // Only fetch if data not loaded yet or currently empty
    //     if (index === 0 && (!loaded.projectList || projectList.length === 0)) {
    //         await fetchProjectInventoryDetails(currentPage, newPageSize, searchTerm);
    //         setLoaded(prev => ({ ...prev, projectList: true }));
    //     } 
    // };
        
    return (
        <div className="container my-2">
            <h6 className="mb-2 fs-6">Developer Module / Project Inventory</h6>
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1" style={{ width: "100%" }}>
                    {/* Tabs Header */}
                    <div className="tabs-container mb-2" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {sections.map((tab) => (
                            <div
                                key={tab.id}
                                className={tab.id === sections[expandedSection].id ? "tabs-clicked" : "tabs"}
                                //onClick={() => handleTabClick(labelToIndex[tab.id])}
                                style={{ cursor: 'pointer' }}
                            >
                                {tab.name}
                            </div>
                        ))}
                    </div>
                
            </div>                    
                        <div
                            className="d-flex"
                            style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                                width: "100%",
                            }}
                        >
                            <div className="d-flex gap-2" style={{ flexDirection: "row", width: "auto", }}>
                                {expandedSection === 0 &&
                                                <Link to="/dashboard/sales/addprojectinventory">
                                                    <Button
                                                        title="+ New Project Inventory"
                                                        type="secondary"
                                                        style={{ width: "auto" }}
                                                    />
                                                </Link> 
                                }                                  
                            </div>
                            <div style={{ width: "auto" }}>
                                <NavigationBar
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
                        {expandedSection === 0 && (
                            <>
                                <ProjectInventoryTable
                                    paginationMode="server"
                                    currentPage={currentPage}
                                    totalItems={totalItems}
                                    pageSize={newPageSize}
                                    data={projectList}
                                    loading={isGridLoading}
                                    onPageChange={handlePageChange}
                                />
                            </>
                        )}                        
            </div>
    );
};

export default ProjectInventoryDetails;
import React, { useState, useMemo, useEffect } from "react";
import GridPagination from "../../Constants/GridPagination/index.jsx";
import { Edit } from "@mui/icons-material";
import Constants from "../../Constants";
import { getSectionAPI } from "../../BaseCommunication/action";
import {
    Dialog,
    DialogTitle,
    DialogContent
} from "@mui/material";
import Button from "../../Constants/Button/index";
import Modal from '../../Constants/Modal/index.jsx';
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import Tooltip from '@mui/material/Tooltip';
import ViewIconRenderer from "../../Constants/ViewIconRenderer/index";
import CommonViewDialog from "../../Constants/CommonViewDialog/index.jsx";
import { formatDate } from "../../Constants/Utils/index";

// Project Inventory Details Table builds the column definitions internally and renders GridPagination
const ProjectInventoryTable = ({    
    pageSize,
    totalItems = 0,
    paginationMode = "client",
    currentPage = 0,
    onPageChange,
    gridConfig,
    onGridReady,
    handleOnGridReady,
    isLoading = false,
    // Backward compatibility with parent passing `data` and `loading`
    data,
    loading
}) => {
    const [expandedPropertyId, setExpandedPropertyId] = useState(null);
    const [sectionList, setSectionList] = useState([]);
    const [facilityList, setFacilityList] = useState([]);
    const [parkingList, setParkingList] = useState([]);
    const [openFacilityModal, setOpenFacilityModal] = useState(false);
    const [openParkingModal, setOpenParkingModal] = useState(false);
    const [unitList, setUnitList] = useState([]);
    const [openModal, setOpenModal] = useState(false);
    const [rowData, setRowData] = useState([]);
    const [unitLoading, setUnitLoading] = useState(false);
    const [selectedSectionId, setSelectedSectionId] = useState(null);

    useEffect(() => {
        if (data && Array.isArray(data)) {
            setRowData(data);
        }
    }, [data]);

    const handleEditClick = (row) => {
        //edit project inventory details logic
    };   

    const handleViewSections = async (property) => {

    // Check if already expanded
    const alreadyExpanded = rowData.some(
        row => row.parentId === property.id && row.isSectionRow
    );

    // If expanded → collapse
    if (alreadyExpanded) {
        const filteredRows = rowData.filter(
            row => row.parentId !== property.id //show only those property which sections are not expanded
        );
        setRowData(filteredRows);
        return;
    }
        // Fetch sections
        const sections = await getSectionAPI(property.id, currentPage, pageSize, "", "");
        // const sections = await resp.json();
        setSectionList(sections);
       
        const sectionRows = sections.map(section => ({
                id: section.sectionId,
                name: section.sectionName,   
                floors: section.floors,
                status: section.status,
                lastUpdatedDate: section.lastUpdatedDate,
                isSectionRow: true,
                parentId: property.id
            })
        );        

        setRowData(prevRows => {
            const updatedRows = [];

            prevRows.forEach(row => {
                updatedRows.push(row);

                if (row.id === property.id) {
                    updatedRows.push(...sectionRows);
                }
            });

            return updatedRows;
        });      
        
    };

    const handleViewUnits = async (section) => {
        const matchedSection = sectionList.find(
            s => s.sectionId === section.id
        );

        setUnitList(matchedSection?.units || []);
        setSelectedSectionId(section.id);
        setOpenModal(true);
    };
    
    const handleViewFacilities = (property) => {
        setFacilityList(property.propertyFacilities || []);
        setOpenFacilityModal(true);
    };

    const handleViewParking = (property) => {
        setParkingList(property.propertyParkings || []);
        setOpenParkingModal(true);
    };

    const handleActionClick = (type, rowData) => {

        switch(type) {
            case "propertySection":
                    if (rowData.isSectionRow)
                        handleViewUnits(rowData);            
                    else 
                        handleViewSections(rowData);
                    break;

            case "parking":
                    handleViewParking(rowData);
                    break;

            case "facilities":
                    handleViewFacilities(rowData);
                    break;

            default:
                    break;                
        }
    };

    
    const ActionCell = ({ item, index }) => (
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <Tooltip title="Edit" arrow>
                <IconButton
                sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                onClick={() => handleEditClick(item)}  >
                    <Edit sx={{ fontSize: 18 }} />
                </IconButton>
            </Tooltip>            
        </div>
    );

    const projectInventoryColumnDefs = useMemo(() => [
        {
            headerName: "ACTION",
            field: "actions",
            width: 90,
            cellRenderer: (params) => {
                const idx = params?.rowIndex ?? 0;
                return <ActionCell item={params?.data} index={idx} />;
            },
        },
        {   headerName: "TIMESTAMP", 
            field: "lastUpdatedDate", 
            width: 200,
            valueFormatter: (p) => formatDate(p.value)
        },
        {   headerName: "PROJECT / SECTION NAME", 
            field: "name", 
            width: 200,
            cellRenderer: (params) => {
                if (params.data.isSectionRow) {
                    return <span style={{ paddingLeft: "20px" }}>↳ {params.value}</span>;
                }
                    return params.value;
            }
        },  
        {   
            headerName: "LOCATION / FLOORS", 
            field: "location", 
            width: 180,
            cellRenderer: (params) =>
                        params.data.isSectionRow
                            ? params.data.floors
                            : params.data.location        
        },
        { headerName: "TOTAL AREA", field: "totalArea", width: 180 },
        { headerName: "STATUS", field: "status", width: 180 },
        { headerName: "TYPE", field: "type", width: 180 },        
        { headerName: "TOP TERRACE CARPET AREA", field: "facilityName", width: 180 },
        { headerName: "PODIUM GARDEN", field: "facilityName", width: 180 },
        // SECTION VIEW BUTTON
        {
            headerName: "PROPERTY SECTION",
            field: "sections",
            width: 150,
            sortable: false,
            filter: false,
            suppressMenu: true,
            actionType: "propertySection",
            cellRenderer: ViewIconRenderer
        },
        // FACILITY VIEW BUTTON
        {
            headerName: "PROPERTY FACILITY",
            field: "facilities",
            width: 150,
            sortable: false,
            filter: false,
            suppressMenu: true,
            actionType: "facilities",
            viewTitle: "View Facility",
            cellRenderer: ViewIconRenderer
        },
        // PARKING VIEW BUTTON
        {
            headerName: "PROPERTY PARKING",
            field: "parking",
            width: 150,
            sortable: false,
            filter: false,
            suppressMenu: true,
            actionType: "parking",
            viewTitle: "View Parking",
            cellRenderer: ViewIconRenderer
        }
    ], [handleViewSections, openModal, handleViewFacilities, handleViewParking]);
    
    const unitColumnDefs = [
        { headerName: "Unit ID", field: "unitId", width: 200},
        { headerName: "Unit No", field: "unitNumber", width: 200 },
        { headerName: "Floor", field: "floorNumber", width: 200 },
        { headerName: "Configuration", field: "unitConfiguration", width: 200 },
        { headerName: "Type", field: "unitType", width: 200  },
        { headerName: "Carpet Area", field: "carpetArea", width: 200  },
        {
            headerName: "Price",
            field: "price",
            width: 200,
            valueFormatter: (params) =>
                params.value
                    ? `₹ ${params.value.toLocaleString("en-IN")}`
                    : ""
        },
        { headerName: "Status", field: "status", width: 200  },
        { headerName: "TOTAL SALEABLE AREA", field: "superBuiltUpArea", width: 200  },
        { headerName: "SALEABLE RATIO", field: "loadingFactor", width: 200  },
        { headerName: "ATT. TERRACE CARPET AREA", field: "facilityName", width: 250  },
        { headerName: "BALCONY AREA", field: "facilityName", width: 150  },
        { headerName: "PORCH AREA", field: "facilityName", width: 150  },
        { headerName: "OPEN/ENCLOSED BALCONY AS SANCTIONED", field: "facilityName", width: 400  }
    ];

    const facilityColumnDefs = [
        { headerName: "Facility No", field: "id", width: 100},
        { headerName: "Facility Name", field: "facilityName", width: 200},
        { headerName: "Area", field: "area", width: 100 },
        { headerName: "Description", field: "description", width: 500 }
    ];

    const parkingColumnDefs = [
        { headerName: "Parking No", field: "id", width: 150},
        { headerName: "Parking Type", field: "parkingType", width: 100},
        { headerName: "Total Slots", field: "totalSlots", width: 100 },
        { headerName: "Reserved Slots", field: "reservedSlots", width: 100 }
    ];

    // Prefer explicit rowData/totalItems, fallback to legacy data/loading
    const effectiveRowData = Array.isArray(rowData) && rowData.length > 0
        ? rowData
        : Array.isArray(data)
        ? data
        : [];
    const effectiveTotalItems = totalItems || effectiveRowData.length;
    const effectiveLoading = typeof isLoading === "boolean" ? isLoading : !!loading;   
    
    return (
        <>       
                <div style={{ height: "400px" }}>
                    {/* Displayed Project Inventory Table  */}
                    <GridPagination
                      columnDefs={projectInventoryColumnDefs}
                      rowData={effectiveRowData}
                      pageSize={pageSize}
                      paginationMode={paginationMode}
                      currentPage={currentPage}
                      totalItems={effectiveTotalItems}
                      gridConfig={gridConfig}
                      onGridReady={onGridReady}
                      handleOnGridReady={handleOnGridReady}
                      isLoading={effectiveLoading}
                      onPageChange={onPageChange}
                      context={{ handleActionClick }}
                      ViewIconRenderer="ViewIconRenderer"
                    />  

                    {/* Displayed Unit Table  */}     
                    <CommonViewDialog
                        open={openModal}
                        onClose={() => setOpenModal(false)}
                        title="Unit Details"
                        columnDefs={unitColumnDefs}
                        rowData={unitList}
                        gridConfig={gridConfig}
                        onGridReady={onGridReady}
                        handleOnGridReady={handleOnGridReady}
                        isLoading={effectiveLoading}
                        onPageChange={onPageChange}
                        currentPage={0}
                        pageSize={10}
                    />            
                    
                    {/* Displayed Facility Table  */}
                    <CommonViewDialog
                        open={openFacilityModal}
                        onClose={() => setOpenFacilityModal(false)}
                        title="Facility Details"
                        columnDefs={facilityColumnDefs}
                        rowData={facilityList}
                        gridConfig={gridConfig}
                        onGridReady={onGridReady}
                        handleOnGridReady={handleOnGridReady}
                        isLoading={effectiveLoading}
                        onPageChange={onPageChange}
                        currentPage={0}
                        pageSize={10}
                    />

                    {/* Displayed Parking Table  */}
                    <CommonViewDialog
                        open={openParkingModal}
                        onClose={() => setOpenParkingModal(false)}
                        title="Parking Details"
                        columnDefs={parkingColumnDefs}
                        rowData={parkingList}
                        gridConfig={gridConfig}
                        onGridReady={onGridReady}
                        handleOnGridReady={handleOnGridReady}
                        isLoading={effectiveLoading}
                        onPageChange={onPageChange}
                        currentPage={0}
                        pageSize={10}
                    />     
                </div>                    
        </>
    );
};

export default ProjectInventoryTable;
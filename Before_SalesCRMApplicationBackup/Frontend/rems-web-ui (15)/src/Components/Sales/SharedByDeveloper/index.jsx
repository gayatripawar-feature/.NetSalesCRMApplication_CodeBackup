import React, { useState, useEffect } from 'react';
import FirmTable from "./Tables/FirmTable";
import DisplayTable from "./Tables/DisplayTable";
import LandownerTable from './Tables/LandownerTable';
import FlatAllotment from './Tables/FlatAllotment';
import { FaFileDownload } from "react-icons/fa";
import { MdBusiness, MdDescription, } from 'react-icons/md';
import { FaBuildingUser } from "react-icons/fa6";
import { MdOutlineMapsHomeWork } from "react-icons/md";
import NavigationBar from '../../Constants/navbar';
import './index.css';
import { useTheme } from "@mui/material/styles";
import { useMediaQuery } from "@mui/material";
import { Menu, MenuItem, IconButton } from "@mui/material";
import { formatDate } from "../../Constants/Utils/index";

import { handleDownloadPDFFirm, handleDownloadPDFFlatAllotement, handleDownloadPDFProject, handleDownloadPDFLandowner } from './Utills/PDFUtills';
const sections = [
    {
        label: "Project Display",
        icon: <MdDescription size={20} />,
        createLabel: "Create Project",
        tab: "display",
        download: handleDownloadPDFProject,
        component: DisplayTable
    },
    {
        label: "Firm Display",
        icon: <MdBusiness size={20} />,
        createLabel: "Create Firm",
        tab: "firm",
        download: handleDownloadPDFFirm,
        component: FirmTable
    },
    {
        label: "Landowner Display",
        icon: <MdOutlineMapsHomeWork size={20} />,
        createLabel: "Create Landowner Info",
        tab: "landowner",
        download: handleDownloadPDFLandowner,
        component: LandownerTable
    },
    {
        label: "Flat Allotment Display",
        icon: <FaBuildingUser size={20} />,
        createLabel: "Create Flat Allotment Info",
        tab: "allotement",
        download: handleDownloadPDFFlatAllotement,
        component: FlatAllotment
    },
];
const SharedbyDeveloper = () => {
    const [loans, setLoans] = useState([]);
    const [expandedSection, setExpandedSection] = useState(0);
    const [showForm, setShowForm] = useState({
        display: false,
        firm: false,
        landowner: false,
        allotement: false,
    });
    const [selectedTab, setSelectedTab] = useState("display");
    const [projectData, setProjectData] = useState([]);
    const [FlatAllotement, setFlatAllotement] = useState([false]);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [Flatdata, setFlatdata] = useState([]);
    const theme = useTheme();
    const [menuAnchorEl, setMenuAnchorEl] = useState(null);
    const menuOpen = Boolean(menuAnchorEl);

    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const handleToggleSection = (index) => {
        const section = sections[index];
        if (!section) return;
        setExpandedSection(index);
        setSelectedTab(section.tab);
        setShowForm({
            display: false,
            firm: false,
            landowner: false,
            allotement: false,
        });
    };

    const handleRowsPerPageCheck = () => {
        console.log("getAndSetList called. Current rowsPerPage =", rowsPerPage);
    };

    const handleMenuOpen = (event) => {
        setMenuAnchorEl(event.currentTarget);
    };
    const handleMenuClose = () => {
        setMenuAnchorEl(null);
    };


    return (
        <div className="container ">
            <div className="d-flex align-items-center">
                <div className='header-row'>
                    {/* Tabs */}
                    <div className={`tabs-container ${isMobile ? "tabs-mobile" : "tabs-desktop"}`}>
                        {sections.map((section, index) => (
                            <div
                                key={index}
                                className={`tab-item ${index === expandedSection ? "tabs-clicked" : "tabs"}`}
                                onClick={() => handleToggleSection(index)}
                            >
                                {section.icon}
                                <span>{section.label}</span>
                            </div>
                        ))}
                    </div>
                    {/* Download PDF */}
                    <div className="download-wrapper">
                        <IconButton onClick={handleMenuOpen}>
                            <FaFileDownload size={22} color="#7C1034" />
                        </IconButton>

                        <Menu
                            anchorEl={menuAnchorEl}
                            open={menuOpen}
                            onClose={handleMenuClose}
                            anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                            transformOrigin={{ vertical: "top", horizontal: "right" }}
                        >
                            {sections.map((section, index) => (
                                <MenuItem
                                    key={index}
                                    onClick={() => {
                                        section.download?.(
                                            index === 0 ? projectData :
                                                index === 1 ? loans :
                                                    index === 2 ? projectData :
                                                        Flatdata
                                        );
                                        handleMenuClose();
                                    }}
                                >
                                    {section.label}
                                </MenuItem>
                            ))}
                        </Menu>

                    </div>
                </div>
            </div>
            <div className="d-flex mt-2 w-100" >
                <div className="ms-auto">
                    <NavigationBar
                        showDateFilters={false}
                        newPageSize={rowsPerPage}
                        setNewPageSize={setRowsPerPage}
                        getAndSetList={handleRowsPerPageCheck}
                    />
                </div>
            </div>

            {expandedSection === 0 && selectedTab === "display" && !showForm[selectedTab] && (
                <div className="content-container mt-4">
                    <DisplayTable
                        data={projectData}
                        rowsPerPage={rowsPerPage}
                    />
                </div>
            )}

            {expandedSection === 1 && selectedTab === "firm" && !showForm[selectedTab] && (
                <div className="content-container mt-4">
                    <FirmTable
                        firms={loans}
                        rowsPerPage={rowsPerPage}
                    />
                </div>
            )}
            {expandedSection === 2 && selectedTab === "landowner" && !showForm[selectedTab] && (
                <div className="content-container mt-4">
                    <LandownerTable
                        data={projectData}
                        rowsPerPage={rowsPerPage}
                    />
                </div>
            )}

            {expandedSection === 3 && selectedTab === "allotement" && !showForm[selectedTab] && (
                <div className="content-container mt-4">
                    <FlatAllotment
                        data={Flatdata}
                        rowsPerPage={rowsPerPage}
                    />
                </div >
            )}
        </div >
    )
}

export default SharedbyDeveloper;



import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import FirmTable from "../../Sales/SharedByDeveloper/Tables/FirmTable";
import DisplayTable from "../../Sales/SharedByDeveloper/Tables/DisplayTable";
import LandownerTable from '../../Sales/SharedByDeveloper/Tables/LandownerTable';
import FlatAllotment from '../../Sales/SharedByDeveloper/Tables/FlatAllotment';
import { FaFileDownload } from "react-icons/fa";
import { MdBusiness, MdDescription, } from 'react-icons/md';
import { FaBuildingUser } from "react-icons/fa6";
import { MdOutlineMapsHomeWork } from "react-icons/md";
import NavigationBar from '../../Constants/navbar';
import '../../Sales/SharedByDeveloper/index.css';
import { useTheme } from "@mui/material/styles";
import { useMediaQuery } from "@mui/material";
import { handleDownloadPDFFirm, handleDownloadPDFFlatAllotement, handleDownloadPDFProject, handleDownloadPDFLandowner } from '../../Sales/SharedByDeveloper/Utills/PDFUtills';
import Button from "../../Constants/Button/index.jsx";

const sections = [
    {
        label: "Project Display",
        icon: <MdDescription size={23} />,
        createLabel: "Create Project",
        tab: "display",
        download: handleDownloadPDFProject,
        component: DisplayTable
    },
    {
        label: "Firm Display",
        icon: <MdBusiness size={23} />,
        createLabel: "Create Firm",
        tab: "firm",
        download: handleDownloadPDFFirm,
        component: FirmTable
    },
    {
        label: "Landowner Display",
        icon: <MdOutlineMapsHomeWork size={23} />,
        createLabel: "Create Landowner Info",
        tab: "landowner",
        download: handleDownloadPDFLandowner,
        component: LandownerTable
    },
    {
        label: "Flat Allotment Display",
        icon: <FaBuildingUser size={23} />,
        createLabel: "Create Flat Allotment Info",
        tab: "allotement",
        download: handleDownloadPDFFlatAllotement,
        component: FlatAllotment
    },
];
const BasicInformation = () => {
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
    const currentDownloadHandler = sections[expandedSection]?.download;
    const handleRowsPerPageCheck = () => {
        console.log("getAndSetList called. Current rowsPerPage =", rowsPerPage);
    };

    return (
        <div className="container">
            <div className="d-flex align-items-center">
                <div className='header-row'>
                    {/* Tabs */}
                    <div className="tabs-container"
                        style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: "8px" }}>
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
                    <div style={{ marginTop: isMobile ? "8px" : 0 }}>
                        {currentDownloadHandler && (
                            <FaFileDownload className='pdf-download-icon'
                                onClick={currentDownloadHandler}
                            />
                        )}
                    </div>
                </div>
            </div>
            
            <div className="d-flex mt-2 align-items-center" style={{ width: "100%" }}>
                
                {/* LEFT: Create Project Button */}
                {/* {expandedSection === 0 && selectedTab === "display" && !showForm[selectedTab] && (
                    <Link to="/dashboard/developer/basicinfo/addproject">
                    <Button
                        title="+ Create Project"
                        type="secondary"
                        style={{ width: "auto" }}
                    />
                    </Link>
                )} */}

                {/* Create Firm Button */}
                {expandedSection === 0 && selectedTab === "display" && !showForm[selectedTab] && (
                    <Link to="/dashboard/developer/basicinfo/addproject">
                    <Button
                        title="+ Add Project Details"
                        type="secondary"
                        style={{ width: "auto" }}
                    />
                    </Link>
                )}

                {/* Create Project Button */}
                {expandedSection === 1 && selectedTab === "firm" && !showForm[selectedTab] && (
                    <Link to="/dashboard/developer/basicinfo/addfirm">
                    <Button
                        title="+ Add Firm Details"
                        type="secondary"
                        style={{ width: "auto" }}
                    />
                    </Link>
                )}
                {/* Create Landowner Button */}
                {expandedSection === 2 && selectedTab === "landowner" && !showForm[selectedTab] && (
                    <Link to="/dashboard/developer/basicinfo/addlandowner">
                    <Button
                        title="+ Add Land Owner Details"
                        type="secondary"
                        style={{ width: "auto" }}
                    />
                    </Link>
                )}
                {/* Create Flat Allotment Button */}
                {expandedSection === 3 && selectedTab === "allotement" && !showForm[selectedTab] && (
                    <Link to="/dashboard/developer/basicinfo/addflatallotment">
                    <Button
                        title="+ Add Flat Allotment Details"
                        type="secondary"
                        style={{ width: "auto" }}
                    />
                    </Link>
                )}

                {/* RIGHT: Search / Pagination */}
                <div style={{ marginLeft: "auto" }}>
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

export default BasicInformation;
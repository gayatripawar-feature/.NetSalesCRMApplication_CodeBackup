import React, { useState } from 'react';
import { IconButton, } from '@mui/material';
import { FaRegClipboard, FaRegShareSquare } from 'react-icons/fa';
import { FaFileDownload } from "react-icons/fa";
import autoTable from "jspdf-autotable";
import Button from '../../Constants/Button';
import { jsPDF } from "jspdf";
import OutshareDisplayForm from './OutShareDisplay/OutshareDisplayForm';
import OutShareDisplayTable from './OutShareDisplay/OutshareDisplayTable';
import CollectDocTable from './CollectDoc/CollectDocTable';
import "./index.css";
import NavigationBar from '../../Constants/navbar';
const SalesSharespace = () => {
    const [activeIcon, setActiveIcon] = useState('outshare');
    const [showForm, setShowForm] = useState(false);
    const [rowsPerPage, setRowsPerPage] = useState(10);
    const [selectedRow, setSelectedRow] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [tableData, setTableData] = useState([
        {
            timestamp: "2024-02-24 10:30 AM",
            shareTo: ["CRM"],
            documentType: "PAN Card",
            document: "pan_card.pdf",
        },
    ]);
    const [sharedWithMeRows, setSharedWithMeRows] = useState([]);
    const handleToggle = (iconName) => {
        setActiveIcon(iconName);
    };
    const handleOutShare = () => {
        setIsEditing(false);
        setSelectedRow(null);
        setShowForm(true);
    };
    const handleCancel = () => {
        setShowForm(false);
        setIsEditing(false);
        setSelectedRow(null);
    };
    const handleDownloadPDFProject = () => {
        const doc = new jsPDF("landscape");
        doc.setFontSize(14);
        doc.text("Out Share Display Report", 14, 15);
        const tableColumn = ["Timestamp", "Share To", "Type of Document"];
        const tableRows = tableData.map(row => [
            row.timestamp || "",
            row.shareTo?.join(", ") || "",
            row.documentType || ""
        ]);
        autoTable(doc, {
            startY: 25,
            head: [tableColumn],
            body: tableRows,
            headStyles: {
                fillColor: [128, 0, 0],
                textColor: [255, 255, 255],
                fontStyle: "bold",
            },
        });
        doc.save("Out_Share_displayReport.pdf");
    };
    const handleDownloadPDFCollect = () => {
        const doc = new jsPDF("landscape");
        doc.setFontSize(14);
        doc.text("Collect Documents Report", 14, 15);
        const tableColumn = ["Shared From", "Timestamp", "Share To", "Type of Document"];
        const tableRows = sharedWithMeRows.map(row => [
            row.sharedFrom || "",
            row.timestamp || "",
            row.shareTo || "",
            row.documentType || ""
        ]);
        autoTable(doc, {
            startY: 25,
            head: [tableColumn],
            body: tableRows,
            styles: { fontSize: 10, cellPadding: 3 },
            headStyles: { fillColor: [128, 0, 0], textColor: [255, 255, 255] },
        });
        doc.save("Collect_Document_Report.pdf");
    };
    const [page, setPage] = useState(0);
    const handleChangePage = (event, newPage) => {
        setPage(newPage);
    };
    const sections = [
        {
            key: "outshare",
            label: "Out Share Display",
            icon: <FaRegClipboard size={20} />,
        },
        {
            key: "collectdoc",
            label: "Collect Docs",
            icon: <FaRegShareSquare size={20} />,
        },
    ];
    const handleFormSubmit = (newRows, isEdit = false) => {
        if (isEdit && selectedRow) {
            setTableData(prev => {
                //  Update the original row being edited
                const updatedTable = prev.map(r =>
                    r.timestamp === selectedRow.timestamp ? { ...newRows[0] } : r
                );
                //  If the user added extra rows in the edit form (rows.length > 1), 
                // we need to add those as new entries to the table
                if (newRows.length > 1) {
                    const extraRows = newRows.slice(1);
                    return [...extraRows, ...updatedTable];
                }
                return updatedTable;
            });
        } else {
            //  Add all rows created in the form to the top of the table
            setTableData(prev => [...newRows, ...prev]);
        }
        setShowForm(false);
        setIsEditing(false);
        setSelectedRow(null);
    };
    return (
        <div className="container my-1">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center">
                <div className="tabs-container sharespace-tabs">
                    {sections.map((section) => {
                        const isActive = activeIcon === section.key;
                        return (
                            <div key={section.key}
                                className={
                                    isActive
                                        ? "tabs-clicked d-flex align-items-center"
                                        : "tabs d-flex align-items-center"
                                }
                                onClick={() => handleToggle(section.key)}
                            >
                                <IconButton
                                    color="primary"
                                    className="tab-icon"
                                    sx={{ color: "inherit" }}
                                >
                                    {section.icon}
                                </IconButton>
                                <span className="tab-label">
                                    &nbsp;{section.label}
                                </span>
                            </div>
                        );
                    })}
                </div>
                <FaFileDownload
                    size={24}
                    color="#7C1034"
                    onClick={() => {
                        if (activeIcon === "outshare") handleDownloadPDFProject();
                        else if (activeIcon === "collectdoc") handleDownloadPDFCollect();
                    }}
                />
            </div>

            <div className="d-flex align-items-center"  >
                {activeIcon === "outshare" && (
                    <Button
                        title="+ New Out Share"
                        type="secondary"
                        onclick={() => handleOutShare(true)}
                        className="sharespace-btn"
                    />
                )}
                <div className="ms-auto">
                    <NavigationBar showDateFilters={false} />
                </div>
            </div>
            {activeIcon === "outshare" && (
                <>
                    {!showForm ? (
                        <div className='pt-3'>
                            <OutShareDisplayTable
                                rows={tableData}
                                page={page}
                                pageSize={rowsPerPage}
                                totalItems={tableData.length}
                                onPageChange={(newPage) => setPage(newPage)}
                                handleEdit={(row) => {
                                    setSelectedRow({
                                        ...row,
                                        files: row.files || [],
                                    });
                                    setIsEditing(true);
                                    setShowForm(true);
                                }}
                            />
                        </div>
                    ) : (
                        <OutshareDisplayForm
                            open={showForm}
                            onClose={handleCancel}
                            isEditing={isEditing}
                            initialData={selectedRow ? [selectedRow] : []}
                            onSubmit={handleFormSubmit}
                        />
                    )}
                </>
            )}
            {/*  SHARED TAB*/}
            {activeIcon === "collectdoc" && (
                <div className='pt-3'>
                    <CollectDocTable
                        currentRows={sharedWithMeRows}
                        page={page}
                        pageSize={rowsPerPage}
                        totalItems={sharedWithMeRows.length}
                        gridConfig={{}}
                        isLoading={false}
                        onGridReady={() => { }}
                        handleOnGridReady={() => { }}
                        onPageChange={(newPage) => setPage(newPage)}
                    />
                </div>
            )}
        </div>
    );
};

export default SalesSharespace;

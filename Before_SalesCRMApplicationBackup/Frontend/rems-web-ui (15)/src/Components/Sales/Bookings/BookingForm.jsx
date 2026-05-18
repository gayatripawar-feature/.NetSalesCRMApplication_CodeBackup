import React, { useState, useEffect, useCallback } from 'react';
import { IconButton} from '@mui/material';
import { FaFileDownload } from "react-icons/fa";
import { toast } from 'react-toastify';
import BookingFormTable from './BookingFormTable';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { Link } from 'react-router-dom';
import NavigationBar from "../../Constants/navbar/index.jsx";
import Button from "../../Constants/Button/index.jsx";
import { getBookingListAPI} from '../../BaseCommunication/action.jsx';
import useDebounce from '../../Constants/Hooks/useDebounce.jsx';
import {dateFetch} from "../../Constants/Utils/index";
import "./Booking.css";

const BookingForm = (props) => {    
    
    //bookings details state
    const [submittedData, setSubmittedData] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");  // Search and filter states
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [bookingTotalItems, setBookingTotalItems] = useState(0);    
    const [newPageSize, setNewPageSize] = useState(10);
    const [isBookingGridLoading, setIsBookingGridLoading] = useState(false); 
    const debouncedSearch = useDebounce(searchTerm, 500);
    
    const fetchBookings = useCallback( async () => {
        setIsBookingGridLoading(true);
        try {
            const startDate = fromDate ? dateFetch(fromDate) : "";
            const endDate = toDate ? dateFetch(toDate) : "";
            const resp = await getBookingListAPI(debouncedSearch, startDate, endDate, currentPage + 1, newPageSize);
            const data = resp.data;

            let rows = [];
            if (Array.isArray(data.pagedRecords)) rows = data.pagedRecords;
            const total = data.totalRecords ? data.totalRecords : rows.length;
            setBookingTotalItems(total);
            setSubmittedData(rows);
            return rows;
          
        } catch (error) {
            toast.error("Error fetching bookings:", error);
            return [];
        }
        finally {
            setIsBookingGridLoading(false);
        }
    }, [currentPage, newPageSize, debouncedSearch, toDate]);

    useEffect(() => {
        fetchBookings();
    }, [fetchBookings]);

    useEffect(() => {
    setCurrentPage(0);
}, [debouncedSearch, fromDate, toDate]);
    
    // Pagination handlers
    const handlePageChange = async (page) => {
        setCurrentPage(page);        
    };   
   
    const handleRowsPerPageChange = (value) => {       
        setNewPageSize(value);
        //setCurrentPage(0);
    };
    
    // PDF download functionality
    const handleDownloadPDFBooking = (e) => {
        const dataToDownload = submittedData;

        if (dataToDownload.length === 0) {
            toast.info("No data available to download", { position: "top-right" });
            return;
        }

        const doc = new jsPDF("landscape");
        doc.setFontSize(14);

        let headerText = "Booking Details Report";
        if (fromDate || toDate || debouncedSearch) {
            headerText += " (Filtered Data)";
        }
        doc.text(headerText, 14, 15);

        let filterDetails = "";
        if (fromDate || toDate) {
            filterDetails += `Date Range: ${fromDate || "Any"} to ${toDate || "Any"}`;
        }
        if (debouncedSearch) {
            filterDetails += `${filterDetails ? " | " : ""}Search: "${debouncedSearch}"`;
        }

        if (filterDetails) {
            doc.setFontSize(10);
            doc.text(filterDetails, 14, 25);
        }

        const tableColumn = [
            "S.NO.", "ENQUIRY NO", "PROJECT NAME", "DATE OF BOOKING", "NAME",
            "MOBILE NO", "EMAIL", "FLAT NO", "TYPE", "BOOKING AMOUNT"
        ];

        const tableRows = dataToDownload.map((row, index) => [
        
            index + 1,
            row?.enquiry?.id || "-",
            row.propertyId || "-",
            row.bookingDate ? new Date(row.bookingDate).toLocaleDateString() : "-",
            row.allotees[0].customer ? `${row.allotees[0].customer.firstName || ''} ${row.allotees[0].customer.lastName || ''}`.trim() || '-' : '-',
            row.allotees[0].customer.phone || "-",
            row.allotees[0].customer?.email || "-",
            row.unit?.unitNumber || "-",
            row.unit?.unitType || "-",
            row.bookingAmount || "-"
        ]);

        autoTable(doc, {
            startY: filterDetails ? 35 : 25,
            head: [tableColumn],
            body: tableRows,
            styles: { fontSize: 8, cellPadding: 2 },
            headStyles: { fillColor: [139, 107, 255], textColor: [255, 255, 255] },
            margin: { top: 20 }
        });

        let filename = "Booking_Details_Report";
        if (fromDate || toDate || debouncedSearch) {
            filename += "_Filtered";
        }
        doc.save(`${filename}.pdf`);

        let successMessage = "PDF downloaded successfully";
        if (fromDate || toDate || debouncedSearch) {
            successMessage += " with applied filters";
        }
        toast.success(successMessage, { position: "top-right", autoClose: 3000 });
    };

    //call this function after delete is successful in BookingFormTable component 
    const handleDeleteSuccess = () => {        
        fetchBookings(currentPage , newPageSize , debouncedSearch);
    };

    return (
        <div className="container my-2">
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1">
                    {/* Tabs Header */}
                    <div className="tabs-container mb-2">                        
                            <div
                                key="booking"
                                className={"tabs-clicked"}
                                style={{ cursor: 'pointer' }}
                            >
                                Bookings
                            </div>                    
                    </div>
                    <IconButton onClick={handleDownloadPDFBooking}>
                        <FaFileDownload id="fileDownload"/>
                    </IconButton>
            </div>                    
                        <div
                            className="d-flex"
                            id="bookingContainer"                            
                        >
                           <div className="d-flex gap-2">
                                {/* New Booking Button */}
                                {!props?.isCrmDisplay &&  
                                    <Link to="/dashboard/sales/booking/addnewbooking">                                
                                        <Button
                                            title="+ New Booking"
                                            type="secondary"
                                            id="newBooking"
                                        />
                                    </Link>
                                }
                            </div>
                            <div className="navbarDiv">
                                <NavigationBar
                                    handleSearchInputChange={(e) => setSearchTerm(e.target.value)}
                                    newPageSize={newPageSize}
                                    //getAndSetList={fetchBookings}
                                    setNewPageSize={(value) => handleRowsPerPageChange(value)}
                                    showDateFilters={true}     
                                    startDate={fromDate}
                                    endDate={toDate}
                                    onStartDateChange={setFromDate}
                                    onEndDateChange={setToDate}
                                    onClearDates={() => {
                                        setFromDate("");
                                        setToDate("");
                                    }}                               
                                />
                            </div>
                        </div>
                                <BookingFormTable
                                    paginationMode="server"
                                    currentPage={currentPage}
                                    totalItems={bookingTotalItems}
                                    pageSize={newPageSize}
                                    data={submittedData}
                                    loading={isBookingGridLoading}
                                    onPageChange={handlePageChange}     
                                    onDeleteSuccess={handleDeleteSuccess}                               
                                /> 
            </div>
    );
};

export default BookingForm;
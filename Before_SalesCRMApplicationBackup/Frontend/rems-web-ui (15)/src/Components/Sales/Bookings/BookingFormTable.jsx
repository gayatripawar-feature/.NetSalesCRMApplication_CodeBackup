
import React, { useState } from "react";
import GridPagination from "../../Constants/GridPagination/index.jsx";
import {IconButton, Tooltip,Typography, Box} from "@mui/material";
import { Edit, WhatsApp, Email, Visibility, Delete } from "@mui/icons-material";
import { toast } from 'react-toastify';
import Constants, {BOOKING_CANCEL_REASON} from "../../Constants";
import { deleteBookingAPI} from '../../BaseCommunication/action.jsx';
import { useNavigate } from "react-router-dom";
import InputFormCreator from "../../Constants/InputFormCreator/index.jsx";
import { useContext } from "react";
import { SessionContext } from "../../SessionContext";
import DialogComponent from "../../Constants/CommonViewDialog/DialogComponent";
import { formatDate } from "../../Constants/Utils";
import {GET_BOOKING_DOCUMENT} from "../../BaseCommunication/constants";
// BookingFormTable builds the column definitions internally and renders GridPagination

// Helper function to get all documents of a specific type
const getAllDocumentsByType = (item, documentType) => {
    const documents = [];
    const allottee = item?.allotees?.find(a => String(a.alloteeType?.typeName) === "Allotee");
    const customerDocs = allottee?.customer?.documents;

    // Add main allottee documents
    if (customerDocs && Array.isArray(customerDocs)) {
        customerDocs.filter(doc => doc?.documentType?.typeName === documentType)
                    .map(doc => {
                        // Convert plain object back to File if needed
                        const fileID = doc?.id;
                        documents.push(fileID);
                    })
        };
    return documents;
};

const BookingFormTable = ({
  // New API
  rowData = [],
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
  loading,
  onDeleteSuccess
  // Action handlers
  
}) => {
    const navigate = useNavigate();
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [selectedPropertyId, setSelectedPropertyId] = useState(null);
    const [selectedReason, setSelectedReason] = useState(null);
    const [otherReason, setOtherReason] = useState("");
    const [errors, setErrors] = useState({bookingCancelReason: "", otherReason: ""});
    const session = useContext(SessionContext);
    
    // Document Preview Handler - Opens each document in new tab
    const handleDocumentPreview = async (item, documentType, documentLabel) => {
        try{            
            const documents = getAllDocumentsByType(item, documentType);
            if (documents.length === 0) {
                toast.info(`No ${documentLabel} documents available`, { position: "top-right" });
                return;
            }

            // Open each document in a new tab
            for (let i = 0; i < documents.length; i++) {
                try {
                    
                    //API call handles opening of document (pdf, image) in new tab and for .doc it downloads on system to view offline
                    //await fetch( documents[i]);
                    //window.open(`https://docs.google.com/gview?url=${GET_BOOKING_DOCUMENT(docId)}&embedded=true`,"_blank");
                    window.open(GET_BOOKING_DOCUMENT(documents[i]), "_blank");
                } catch (error) {
                    console.error(`Error opening document ${i + 1}:`, error);
                    toast.error(`Error opening document ${i + 1}`, { position: "top-right" });
                }
            };            
        } catch (error) {
            console.error(error);
            toast.error("Error fetching documents");
        }
    };

    // Render document cell with eye icon
    const renderDocumentCell = (item, documentType, documentLabel) => {
        const documents = getAllDocumentsByType(item, documentType);
        const documentCount = documents.length;

        return (
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1 }}>
                <Tooltip title={`View ${documentLabel} (${documentCount} documents)`} arrow>
                    <span>
                    <IconButton
                        sx={{
                            color: documentCount > 0 ? Constants.primaryColor : "#ccc",
                            cursor: documentCount > 0 ? 'pointer' : 'default'
                        }}
                        onClick={() => documentCount > 0 && handleDocumentPreview(item, documentType, documentLabel)}
                        disabled={documentCount === 0}
                        size="small"
                    >
                        <Visibility fontSize="small" />
                    </IconButton>
                    </span>
                </Tooltip>
            </Box>
        );
    };

    const handleEditClick = async (item) => {   
        const editBookingId = item.id;
        if(!editBookingId){
            toast.error("Booking id not found");
            return;
        }   
        
        navigate(`/dashboard/sales/booking/addnewbooking/${editBookingId}`);        
    };

    const fields = {
        input: [
            {
                name: "deleteBookingReason",
                label: "Reason",
                type: "selectbox",
                placeholder: "Search booking cancellation reason",                
                selectedOptionList: BOOKING_CANCEL_REASON,
                value: selectedReason || null,
                onChange: (selectedOption) => setSelectedReason(selectedOption.value),
                errorMsg: errors.bookingCancelReason, 
                required: "*"   
            },
            { 
                name: "otherReason", 
                label: "Other Reason", 
                type: "input",
                value: otherReason || "",
                onChange: (e) => setOtherReason(e.target.value),
                errorMsg: errors.otherReason, 
                required: selectedReason === "Other" ? "*" : "",
                showInput: selectedReason === "Other" ? true : false
            }           

        ]
    };

    const handleDeleteClick = (item) => {          
        const bookingData = data.find(data => data.id === item.id);
        setSelectedBookingId(item?.id);
        setSelectedPropertyId(bookingData?.propertyId);
        setShowDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        if(!selectedReason){
            setErrors({bookingCancelReason: "Please select cancellation reason"});
            return;
        }
        if(selectedReason === "Other" && !otherReason)
        {   
            setErrors({otherReason: "Please enter other reason"});
            return;
        }

        try {
            const payload = {
                "bookingId" : selectedBookingId, 
                "propertyId" : selectedPropertyId, 
                "cancellationReason": selectedReason === "Other" ? otherReason : selectedReason, 
                "lastUpdatedBy": session.id
            };
            const data = await deleteBookingAPI(payload);
           
            if (data.statusCode === 200) {
                toast.success(data.message);
                onDeleteSuccess?.();   //callback parent function for bookings refetch
            }
            
        } catch (error) {
            toast.error("Failed to delete booking");
        } finally {            
            setShowDeleteModal(false);
            setSelectedBookingId(null);
            setSelectedReason(null);
            setOtherReason("");
            setErrors({bookingCancelReason: "", otherReason: ""});
        }
    };

    const handleWhatsAppClick = (item) => {
        if (item.mobileNo) {
            const whatsappUrl = `https://wa.me/91${item.mobileNo}`;
            window.open(whatsappUrl, '_blank');
        } else {
            toast.error("No mobile number available", { position: "top-right" });
        }
    };

    const handleEmailClick = (item) => {
        
        if (item?.emailID) {
            const mailtoUrl = `mailto:${item.emailID}`;
            window.open(mailtoUrl, '_blank');
        } else {
            toast.error("No email address available", { position: "top-right" });
        }
    };

    // Helper function to render multiple co-allottees in a single cell
    const renderMultipleCoAllottees = (coAllottees, field) => {
        if (!coAllottees || !Array.isArray(coAllottees)) {
            return '-';
        }

        return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {coAllottees.map((coAllottee, index) => (
                    <div key={index} style={{
                        padding: '2px 4px',
                        borderBottom: index < coAllottees.length - 1 ? '1px solid #e0e0e0' : 'none'
                    }}>
                        {coAllottee[field] || '-'}
                    </div>
                ))}
            </div>
        );
    };

    // console.log("Table Data:", data);    
    
    const ActionCell = ({ item, index }) => (
    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
    <Tooltip title="Edit" arrow>
        <span>
        <IconButton
        sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
        onClick={() => handleEditClick(item)}  >
            <Edit sx={{ fontSize: 18 }} />
        </IconButton>
        </span>
    </Tooltip>
    <Tooltip title="WhatsApp" arrow>
        <span>
        <IconButton
        sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
        onClick={() => handleWhatsAppClick(item)} >
            <WhatsApp sx={{ fontSize: 18 }} />
        </IconButton>
        </span>
    </Tooltip>
    <Tooltip title="Email" arrow>
        <span>
        <IconButton
        sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
        onClick={() => handleEmailClick(item)} >
            <Email sx={{ fontSize: 18 }} />
        </IconButton>
        </span>
    </Tooltip>
    <Tooltip title="Cancel" arrow>
        <span>
        <IconButton
        sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
        onClick={() => handleDeleteClick(item)} >
            <Delete sx={{ fontSize: 18 }} />
        </IconButton>
        </span>
    </Tooltip>
    </div>
    );
  
    const bookingColumnDefs = [
        {
            headerName: "ACTIONS",
            field: "actions",
            width: 200,
            cellRenderer: (params) => {
                const idx = params?.rowIndex ?? 0;
                return <ActionCell item={params?.data} index={idx} />;
            },
        },
        {   headerName: "TIMESTAMP", field: "timestamp", width: 180 ,valueFormatter: (p) => formatDate(p.value) },
        { headerName: "BOOKING ID", field: "id", width: 120 },
        { headerName: "PROJECT", field: "projectName", width: 120 },
        {   headerName: "BOOKING DATE", 
            field: "dateOfFlatBooking", 
            width: 180,
            valueFormatter: (p) => formatDate(p.value)
        },
        { headerName: "ALLOTEE", field: "nameOfAllottee", width: 120, 
        },
        { headerName: "SOURCE", field: "sourceName", width: 120 },
        {   headerName: "DOB", 
            field: "dateOfBirth", 
            width: 100,
            valueFormatter: (p) => formatDate(p.value)
        },
        { headerName: "OCCUPATION", field: "occupation", width: 120 },
        { headerName: "PAN", field: "panNo", width: 120 },
        { headerName: "AADHAR", field: "adhaarNo", width: 120 },
        { headerName: "MOBILE", field: "mobileNo", width: 120 },
        { headerName: "ALTERNATE MOBILE", field: "alternateMobileNo", width: 180 },
        { headerName: "WHATSAPP", field: "whatsappNo", width: 120 },
        { headerName: "EMAIL", field: "emailID", width: 200 },
        { headerName: "ADDRESS", field: "address", width: 120 },
        { headerName: "CO-ALLOTEE", field: "nameOfCoallottee", width: 150 },
        {   headerName: "DOB-CO-ALLOTEE", 
            field: "dobOfCoallottee", 
            width: 150,
            valueFormatter: (p) => formatDate(p.value)
        },
        { headerName: "OCCUPATION-CO-ALLOTEE", field: "occupationCoallottee", width: 200 },
        { headerName: "PAN-CO-ALLOTEE", field: "panNoCoallottee", width: 150 },
        { headerName: "MOBILE NO. (CO-ALLOTEE)", field: "mobileNoCoallottee", width: 220 },
        { headerName: "EMAIL (CO-ALLOTEE)", field: "emailCoallottee", width: 280 },
        { headerName: "FLAT NO.", field: "flatNo", width: 120 },
        { headerName: "TYPE", field: "type", width: 120 },
        { headerName: "WING", field: "wing", width: 120 },
        { headerName: "SOLD RATE", field: "soldRate", width: 120},
        { headerName: "ENCLOSED BALCONY IN (SQ. MTR.)", field: "enclosedBalcony", width: 260 },
        { headerName: "OPEN BALCONY IN (SQ. MTR.)", field: "openBalcony", width: 260 },
        { headerName: "TERRACE IN (SQ. MTR.)", field: "terrace", width: 260 },
        { headerName: "PARKING", field: "parking", width: 120 },
        { headerName: "FLOOR", field: "floor", width: 80 },
        { headerName: "TOTAL CONSIDERATION /AGREEMENT VALUE", field: "totalConsideration", width: 330 },
        { headerName: "BOOKING AMOUNT", field: "bookingAmount", width: 180 },
        { headerName: "STAMP DUTY (7% OF AGREEMENT COST)", field: "stampDuty", width: 300 },
        { headerName: "REGISTRATION FEE(1% OF AGREEMENT COST)", field: "registrationFee", width: 320 },
        { headerName: "GST AMOUNT", field: "gstAmount", width: 150 },             
        { headerName: "PAYMENT MODE", field: "paymentMode", width: 150 },
        { headerName: "CHEQUE/TRN NO.", field: "chequeTRNNo", width: 150 },
        { headerName: "CHEQUE/TRN DATE", field: "chequeTRNDate", width: 180, valueFormatter: (p) => formatDate(p.value)},
        { headerName: "BANK NAME", field: "bankName", width: 120 },
        { headerName: "BANK DETAILS", field: "bankDetails", width: 180 },   
        {
            headerName: "PAN CARD",
            field: "panCard",
            width: 150,
            cellRenderer: (params) => renderDocumentCell(params?.data?._raw || params?.data, "Pan", "Pan Card")
        },
        {
            headerName: "AADHAR CARD",
            field: "adhaarCard",
            width: 150,
            cellRenderer: (params) => renderDocumentCell(params?.data?._raw || params?.data, "Aadhar", "Aadhar Card")
        },
        {
            headerName: "MARRIAGE CERTIFICATE",
            field: "marriageCertificate",
            width: 200,
            cellRenderer: (params) => renderDocumentCell(params?.data?._raw || params?.data, "MarriageCertificate", "Marriage Certificate")
        },
        {
            headerName: "PASSPORT PHOTO",
            field: "passportPhoto",
            width: 150,
            cellRenderer: (params) => renderDocumentCell(params?.data?._raw || params?.data, "Photo", "Passport Photo")
        },
        {
            headerName: "OTHER DOCUMENTS",
            field: "otherDocuments",
            width: 200,
            cellRenderer: (params) => renderDocumentCell(params?.data?._raw || params?.data, "Other", "Other Documents")
        }        
    ];

    // Prefer explicit rowData/totalItems, fallback to legacy data/loading
    const effectiveRowData = Array.isArray(rowData) && rowData.length > 0
        ? rowData
        : Array.isArray(data)
        ? data
        : [];
        //console.log("effective row data = ", effectiveRowData);
    const effectiveTotalItems = totalItems || effectiveRowData.length;
    const effectiveLoading = loading ? loading : isLoading;

    // Map incoming booking items (which may be nested like { item1: [...] }) to flat rows expected by the grid
    const mappedRowData = effectiveRowData.map((item) => {
        //console.log("item.lastUpdatedDate =", item.lastUpdatedDate);
        const primary = (item.allotees && item.allotees[0] && item.allotees[0].customer) ? item.allotees[0].customer : {};
        const coAllottees = (item.allotees || []).slice(1).map(a => a.customer || {});
        
        return {
            // keep original identifiers
            timestamp: item?.lastUpdatedDate || "",
            id: item?.id,   
            projectName: item?.propertyId || "-",
            dateOfFlatBooking: item?.bookingDate || "",
            nameOfAllottee: primary ? `${primary?.firstName || ''} ${primary?.lastName || ''}`.trim() || '-' : '-',
            sourceName: item?.enquiry?.source || '',
            dateOfBirth: primary?.dateOfBirth || '',
            occupation: primary?.occupation || '',
            panNo: primary?.panNo || '',
            adhaarNo: primary?.aadharNo || '',
            mobileNo: primary?.phone || primary?.mobile || '',
            alternateMobileNo: primary?.alternateNo || '',
            whatsappNo: primary?.whatsapp || '',
            emailID: primary?.email || '',
            address: primary?.address || '',
            nameOfCoallottee: coAllottees?.map(c => `${c.firstName || ''} ${c.lastName || ''}`.trim()).filter(Boolean).join(', ') || '-',
            dobOfCoallottee: coAllottees?.map(c => c.dateOfBirth).filter(Boolean).join(', ') || '-',
            occupationCoallottee: coAllottees?.map(c => c.occupation).filter(Boolean).join(', ') || '-',
            panNoCoallottee: coAllottees?.map(c => c.panNo).filter(Boolean).join(', ') || '-',
            mobileNoCoallottee: coAllottees?.map(c => c.phone || '').filter(Boolean).join(', ') || '-',
            emailCoallottee: coAllottees?.map(c => c.email || '').filter(Boolean).join(', ') || '-',
            flatNo: item?.unit?.unitNumber || item?.flatNo || '',
            type: item?.unit?.unitType || item?.type || '',
            wing: item?.sectionId || "",
            soldRate: item?.finalSquareFtRate || item?.soldRate || '',
            enclosedBalcony: (item?.unit?.facilities?.facilityName === 'encloseBalcony' || item?.unit?.facilities?.facilityName === 'enclosedBalcony')  
                                ? item?.unit?.facilities?.area : "",
            openBalcony: (item?.unit?.facilities?.facilityName === 'openBalcony' || item?.unit?.facilities?.facilityName === 'OpenBalcony')  
                                ? item?.unit?.facilities?.area : "",
            terrace: (item?.unit?.facilities?.facilityName === 'terrace' || item?.unit?.facilities?.facilityName === 'Terrace')  
                                ? item?.unit?.facilities?.area : "",
            parking: item?.parkingId || '-',
            floor: item?.unit?.floorNumber || item?.floor || '',
            totalConsideration: item?.agreementCost || item?.totalConsideration || '',
            bookingAmount: item?.bookingAmount || 0,
            stampDuty: item?.stampDuty || '',
            registrationFee: item?.registrationFees || item?.registrationFee || '',
            gstAmount: item?.gstAmount || '',
            paymentMode: item?.paymentMode || '',
            chequeTRNNo: item?.transactionId || item?.chequeNo || '',
            chequeTRNDate: item?.chequeDate || '',
            bankName: item?.bankName || "",
            bankDetails: `${item?.bankName || ''} ${item?.branchName || ''}`.trim(),
            // Include original item for action handlers
            _raw: item,
        };
    });

    return (
        <>       
                <div style={{ height: "520px" }}>
                    <GridPagination
                      columnDefs={bookingColumnDefs}
                      rowData={mappedRowData}
                      pageSize={pageSize}
                      paginationMode={paginationMode}
                      currentPage={currentPage}
                      totalItems={effectiveTotalItems}
                      gridConfig={gridConfig}
                      onGridReady={onGridReady}
                      handleOnGridReady={handleOnGridReady}
                      isLoading={effectiveLoading}
                      onPageChange={onPageChange}
                    />
                </div>        

                <DialogComponent
                open={showDeleteModal}                                                                                                                                                  
                title="Confirm Cancel Booking"
                onClose={() => setShowDeleteModal(false)}
                onSubmit={handleConfirmDelete}
                cancelText="No"
                submitText="Yes, Delete"
                disableSubmit={!selectedReason}
                >                
                    <h6>Are you sure you want to cancel this booking?</h6>

                    <InputFormCreator form={fields} />
                   
                </DialogComponent>            
        </>
    );
};

export default BookingFormTable;
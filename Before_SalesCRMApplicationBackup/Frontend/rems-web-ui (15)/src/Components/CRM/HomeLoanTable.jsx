import { useState } from "react";
import GridPagination from "../Constants/GridPagination/index.jsx";
import {IconButton, Tooltip,Typography, Box, Dialog, DialogTitle, DialogContent, DialogActions, Button} from "@mui/material";
import {  Edit, WhatsApp, Email, Delete} from "@mui/icons-material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { toast } from 'react-toastify';
import EditIcon from "@mui/icons-material/Edit";
import Constants, {BOOKING_CANCEL_REASON} from "../Constants";
import {FundingTypes} from "../Constants";
import {updateFundingType, deleteBooking} from "./homeLoanSlice";
import { useDispatch, useSelector } from "react-redux";
import {mapCustomer, mapCustomerCoallottee, toNumber} from "../Constants/Utils/index";
import InputFormCreator from "../Constants/InputFormCreator/index";
import DialogComponent from "../Constants/CommonViewDialog/DialogComponent";
import { useContext } from "react";
import { SessionContext } from "../SessionContext";

// HomeLoan Table builds the column definitions internally and renders GridPagination
const HomeLoanTable = ({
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
    //onApplicabilityChange,
    onEditBankDetails,
    bankList,
    bankerList,
    onDeleteSuccess
    // Action handlers
}) => {
    const dispatch = useDispatch();
    const [selectedItem, setSelectedItem] = useState(null);
    const [openConfirm, setOpenConfirm] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [selectedBookingId, setSelectedBookingId] = useState(null);
    const [selectedPropertyId, setSelectedPropertyId] = useState(null);
    const [selectedReason, setSelectedReason] = useState(null);
    const [otherReason, setOtherReason] = useState("");
    const [errors, setErrors] = useState({bookingCancelReason: "", otherReason: ""});
    const session = useContext(SessionContext);
    const handleFundingTypeChange = async (item) => {
        const fundingType = item?.fundingType;
        if(fundingType === "Select") return;

        //booking save api call here for update funding type
        const original = item?._raw;
        const {homeLoanDetails, ...rest} = original;
        const currentDate = new Date().toISOString();

        const primary = (rest?.allotees && rest?.allotees[0] && rest?.allotees[0].customer) ? rest?.allotees[0]?.customer : {};
        const coAllottees = (rest?.allotees || []).slice(1)?.map(a => a?.customer || {});

        const primaryCustomer = mapCustomer(
            primary,
            true,
            primary?.lastUpdatedBy,
            "Allotee",
            primary?.firstName,
            primary?.middleName,
            primary?.lastName
        );

        const coCustomers = coAllottees
            .filter(c => c?.firstName?.trim() !== "") //check if data is not empty and map each co-allottee
            .map(c => {                
                return mapCustomerCoallottee(
                    c,
                    true,
                    rest.lastUpdatedBy,
                    "Coallotee",
                    c?.firstName,
                    c?.middleName,
                    c?.lastName
                );
        });

        const payload = { 
            bookingId : rest?.id ?? "",           
            enquiryId: rest?.enquiry?.id,
            bookingDate: rest?.bookingDate,
            bookingAmount: rest?.bookingAmount,
            paymentMode: rest?.paymentMode,
            bankName: rest.paymentMode !== "Cash" ? rest?.bankName : "",
            branchName: rest.paymentMode !== "Cash" ? rest?.bankDetails : "",
            chequeNo: rest.paymentMode !== "Cash" ? rest?.chequeTRN : "",
            chequeDate: rest.paymentMode !== "Cash" ? new Date(rest?.chequeDate).toISOString() : "",
            lastUpdatedBy: rest?.lastUpdatedBy,
            propertyId: rest?.propertyId,
            sectionId: rest.sectionId,
            unitId: rest.unitId,
            parkingId: rest?.parkingId,
            finalSquareFtRate: rest.finalSquareFtRate,
            agreementCost: rest.agreementCost,
            stampDuty: rest.stampDuty,
            registrationFees: rest.registrationFees,
            gstAmount: rest.gstAmount,
            fundingType: fundingType,
            lastUpdatedDate: currentDate,
            customers: [
                primaryCustomer,
                ...coCustomers
            ]        
        };
        
        try{
            const result = await dispatch(updateFundingType({payload, fundingType})).unwrap();
            toast.success("Funding type updated successfully for booking id :"+ payload.bookingId);
        }catch(e){
            console.error("Failed to update funding type in booking!",e);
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
        if (!item.emailID) {
            toast.error("No email address available");
            return;
        }

        let subject = "";
        let body = "";

        if (item.bookingConfirmation === "Booked") {
            subject = encodeURIComponent("Booking Confirmation");
            body = encodeURIComponent(`Dear ${item.nameOfAllottee},\n\nCongratulations! Your booking for flat number ${item.flatNo} has been confirmed.\n\nThank you for choosing our services.\n\nBest regards,\nShubh Matoshri Associates`);
        } else if (item.bookingConfirmation === "Cancelled") {
            subject = encodeURIComponent("Booking Cancellation");
            body = encodeURIComponent(`Dear ${item.nameOfAllottee},\n\nWe regret to inform you that your booking for flat number ${item.flatNo} has been cancelled due to the following reason: ${item.bookingCancellationReason}.\n\nPlease contact us for further assistance.\n\nBest regards,\nShubh Matoshri Associates`);
        } else {
            subject = encodeURIComponent("Regarding Home Loan Applicability");
            body = encodeURIComponent(`Dear ${item.nameOfAllottee},\n\nWe would like to discuss the home loan applicability for your booking of flat number ${item.flatNo}.\n\nPlease get in touch with us at your earliest convenience.\n\nBest regards,\nShubh Matoshri Associates`);
        }           

            const mailtoUrl = `mailto:${item.emailID}?subject=${subject}&body=${body}`;
            window.open(mailtoUrl, "_blank");        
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
        const bookingData = data.find(data => data.id === item.bookingId);
        setSelectedBookingId(item?.bookingId);
        setSelectedPropertyId(bookingData?._raw?.propertyId);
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
                const data = await dispatch(deleteBooking(payload)).unwrap();
                if (data?.result?.statusCode === 200) {
                    toast.success(data?.result?.message || "Booking deleted successfully");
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

    const ActionCell = ({ item, index }) => (
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
        <Tooltip title="Edit" arrow>
            <span>
            <IconButton
            sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
            onClick={() => {
                const isHomeLoan = item?.fundingType === "Home Loan";  
                isHomeLoan ? onEditBankDetails(item, "edit") : toast.info("Editing allowed only for home loan funding type", { position: "top-right" });   
            }}>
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

    const homeLoanColumnDefs = [
        {   headerName: "ACTIONS",
            field: "actions",
            width: 200,
            cellRenderer: (params) => {
                const idx = params?.rowIndex ?? 0;
                return <ActionCell item={params?.data} index={idx} />;
            },
        },
        { headerName: "FLAT NO.", field: "flatNo", width: 100 },
        { headerName: "NAME OF ALLOTTEE", field: "nameOfAllottee", width: 180 },
        { headerName: "FLOOR", field: "floor", width: 80 },
        { headerName: "EMAIL ID", field: "emailID", width: 210 },
        { headerName: "MOBILE NO", field: "mobileNo", width: 120 },
        {   headerName: "Funding Type",
            field: "fundingType", 
            width: 150, 
            editable: true, 
            cellEditor: "agSelectCellEditor", 
            cellEditorParams: { values: FundingTypes },
            cellRenderer: params => (
                <span style={{ cursor: "pointer" }}>
                {params.value || "Select"}
                <span style={{ fontSize: "10px", marginLeft: 6 }}>▼</span>
                </span>
            ),
            onCellValueChanged: (params) => {
                if (params.oldValue === params.newValue) return;
                handleFundingTypeChange(params.data); // send updated row to parent
            } 
        },          
        { 
            headerName: "BANK NAME", 
            field: "bankName", 
            width: 150,
            cellRenderer: (params) => {  
                
                const isHomeLoan = params.data?.fundingType === "Home Loan";
                    return (
                    <div
                        style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 6
                        }}
                    >
                        {/* bank name */}
                        <span>{params.value || ""}</span>

                        {/* Edit icon */}
                        <Tooltip
                        title={
                            isHomeLoan
                            ? "Edit Bank Details"
                            : "Editing allowed only for Home Loan"
                        }
                        arrow
                        >
                        <span> {/* Important wrapper */}
                        <EditIcon
                        fontSize="small"
                        style={{ 
                                opacity: isHomeLoan ? 1 : 0.5,
                                cursor: isHomeLoan ? "pointer" : "not-allowed",
                                pointerEvents: isHomeLoan ? "auto" : "none"
                            }}
                        titleAccess="Edit Bank Details"
                        onClick={() => {
                            if (!isHomeLoan) return;
                            onEditBankDetails(params.data, "add");   //call only if selected value is Home Loan                          
                        }}
                        />
                        </span>
                        </Tooltip>
                    </div>
                );
            } 
        },
        {   headerName: "BANKER NAME", 
            field: "bankerName", 
            width: 170,
            cellRenderer: (params) => {  
                    return (
                        <div
                            style={{
                            display: "flex",
                            alignItems: "center",
                            gap: 6
                            }}
                        >
                            {/* banker name */}
                            <span>  {params.value || ""}  </span>
                        </div>
                    );
            } 
        },
        { headerName: "LOAN ACCOUNT NO.", field: "loanAccountNo", width: 120 },
        { headerName: "LOAN AMOUNT", field: "loanAmount", width: 120 },
        {   
            headerName: "SANCTION LETTER", 
            field: "sanctionLetter", 
            width: 120,
            sortable: false,
            filter: false,
            cellRenderer: (params) => {  
                const value = params.value;
                if (!value) return "";

                // Case 1: newly uploaded (blob URL)
                if (value) {
                    return (
                    <PictureAsPdfIcon
                        style={{ cursor: "pointer" }}
                        onClick={() => window.open(value, "_blank")}
                    />
                    );
                }

                 // Case 2: existing file (string or backend filename)
                if (typeof value === "string" || value.name) {
                    //toast.info("File will be available after editing bank details");
                    return <PictureAsPdfIcon style={{ color: "#aaa" }} />;
                }  
            }
        }
    ];

    // Prefer explicit rowData/totalItems, fallback to legacy data/loading
    const effectiveRowData = Array.isArray(rowData) && rowData.length > 0
        ? rowData
        : Array.isArray(data)
        ? data
        : [];
    const effectiveTotalItems = totalItems ?? effectiveRowData.length;
    const effectiveLoading = loading || isLoading;

    // Map incoming booking items (which may be nested like { item1: [...] }) to flat rows expected by the grid
    const mappedRowData = effectiveRowData.map((item) => {
        
        const primary = (item?.allotees && item?.allotees[0] && item?.allotees[0].customer) ? item?.allotees[0]?.customer : {};
        const homeLoan = item?.homeLoanDetails || {};
        const fundingType = item?.fundingType;

        return {
            // keep original identifiers
            bookingId: item?.id ?? '',
            flatNo: item?.unit?.unitNumber ?? item?.flatNo ?? '',
            unitId: item?.unit?.unitId,
            bankId: fundingType === "Home Loan" ? homeLoan.bankName : "",
            nameOfAllottee: primary ? `${primary?.firstName ?? ''} ${primary?.lastName ?? ''}`.trim() ?? '-' : '-',
            floor: item?.unit?.floorNumber ?? item?.floor ?? '',
            emailID: primary?.email ?? '',
            mobileNo: primary?.phone ?? primary?.mobile ?? '',
            fundingType: fundingType ?? "Select",            
            bankName: fundingType === "Home Loan" ? homeLoan.bankName : "",
            bankerName: fundingType === "Home Loan" ? homeLoan.bankerName : "",
            bankerMobileNo: fundingType === "Home Loan" ? homeLoan.bankerMobileNo : "",
            loanAccountNo: fundingType === "Home Loan" ? homeLoan.loanAccountNo : null,
            loanAmount: fundingType === "Home Loan" ? homeLoan.loanAmount : null,
            sanctionLetter: fundingType === "Home Loan" ? homeLoan.sanctionLetterUrl : null,
            _raw: item
        };
    });
   
    return (
        <>       
                <div style={{ height: "400px" }}>
                    <GridPagination
                      columnDefs={homeLoanColumnDefs}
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
                    <Dialog open={openConfirm} onClose={() => setOpenConfirm(false)}>
                        <DialogTitle>Confirm Email</DialogTitle>

                        <DialogContent>
                            Are you sure you want to send email to{" "}
                            <strong>{selectedRow?.emailID}</strong>?
                        </DialogContent>

                        <DialogActions>
                            <Button onClick={() => setOpenConfirm(false)} color="secondary">
                            Cancel
                            </Button>

                            <Button
                            onClick={() => {
                                handleEmailClick(selectedRow);
                                setOpenConfirm(false);
                            }}
                            variant="contained"
                            color="primary"
                            >
                            Send
                            </Button>
                        </DialogActions>
                    </Dialog>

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

export default HomeLoanTable;
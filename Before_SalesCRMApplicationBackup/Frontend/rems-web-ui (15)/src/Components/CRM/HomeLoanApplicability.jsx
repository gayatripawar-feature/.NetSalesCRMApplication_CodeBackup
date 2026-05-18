import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import { Dialog, DialogTitle, DialogContent, DialogActions, Button } from '@mui/material';
import NavigationBar from "../Constants/navbar/index.jsx";
import HomeLoanTable from './HomeLoanTable';
import InputFormCreator from "../Constants/InputFormCreator";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import {toNumber, validateByType} from "../Constants/Utils/index";
import {fetchBanks, selectBankList, selectBanksState} from "./bankSlice";
import { fetchBookings, selectAllBookings, selectBookingsLoading, selectTotalCount, addHomeLoanApplication, editHomeLoanApplication, getHomeLoanApplication } from "./homeLoanSlice";
import { toast } from 'react-toastify';
import Loader from "../Constants/Loader";

const initialFormState = {
        flatNo: "",
        nameOfAllottee: "",
        bankName: "",
        bankerName: "",
        bankerMobileNo: "",
        loanAccountNo: null,
        loanAmount: null,
        sanctionLetter: {file: null, name: "", url: null}
};

const HomeLoanApplicability = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const { page, pageSize, search, totalCount } = useSelector(selectBanksState);
    const bankList = useSelector(selectBankList);
    

    const bookingLoading = useSelector(selectBookingsLoading);
    const bookings = useSelector(selectAllBookings);
    const loanId = useSelector((state) => state.homeLoan.data);
    const totalItems = bookings.length;
    // Main state management
    const [submittedData, setSubmittedData] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [newPageSize, setNewPageSize] = useState(10);
    const [openBankForm, setOpenBankForm] = useState(false);
    const [selectedRow, setSelectedRow] = useState(null);
    const [editLoanId, setEditLoanId] = useState(null);
    const [bankForm, setBankForm] = useState(initialFormState);
    const [errors, setErrors] = useState({}); 
    const [mode, setMode] = useState("");
    const [selectedBank, setSelectedBank] = useState({});
    const [loading, setLoading] = useState(false);

    const fetchHomeLoanDetails = useCallback(
        (searchTerm, fromDate, toDate, currentPage, newPageSize) => {
            dispatch(
            fetchBookings({
                searchText: searchTerm,
                fromDate: fromDate,
                toDate: toDate,
                pageNo: currentPage,
                pageSize : newPageSize
            })
            );
        },
        [dispatch]
    );

    //called useEffect for initial render of bookings list
    useEffect(() => {
        fetchHomeLoanDetails(searchTerm, fromDate, toDate, currentPage, newPageSize);
    }, [searchTerm, toDate, currentPage, newPageSize]);

    // Refetch when page size changes; reset to first page
    useEffect(() => {        
        if (currentPage !== 0)    
            setCurrentPage(0);         
    }, [newPageSize, searchTerm, toDate]);

    useEffect(() => {    
        if(!openBankForm) return;
        dispatch(fetchBanks({ page : 0, pageSize : 100, searchTerm : "" }));
    }, [openBankForm]);

    useEffect(() => {
        if(!bankForm.bankName) return;
        const bank = (bankList ? bankList?.find(bank => bank.id === bankForm.bankName) : {});
        setSelectedBank(bank);  
    },[bankList, bankForm.bankName]);

    useEffect(() => {
        if(!bankForm.bankerName) return;

        const selectedBanker = selectedBank?.bankers?.find(banker => banker.id === bankForm.bankerName);

        if(selectedBanker !== undefined){
            setBankForm(prev => ({
                ...prev,
                bankerMobileNo: selectedBanker?.mobileNo,
            }));       
        } 
    }, [bankForm.bankerName]);
    
    const bankAssetTypeList = bankList ? bankList?.map(bank => ({ value: bank.id, label: bank.name })) : [];
    
    const bankerAssetTypeList = selectedBank?.bankers?.map(banker => ({ value: banker.id, label: banker.bankerName }));
    
    const state = useSelector((state) => state);
    
    //populate bank details form and open modal
    const handleOpenBankForm = async (row, modeFromChild) => {   
        setMode(modeFromChild);  
        setSelectedRow(row);
        const result = await dispatch(getHomeLoanApplication({ unitId: row?.unitId })).unwrap();
        const loanIdFromAPI = result?.data?.data?.id;
        setEditLoanId(loanIdFromAPI);

        //call API to get home loan details by id and then populate form and open modal
        if(modeFromChild === "edit" || loanIdFromAPI){ 
            try {
                setBankForm({
                    flatNo: row.flatNo || "", //display flat no but pass unit id in API call for backend reference
                    nameOfAllottee: row.nameOfAllottee || "",
                    bankName: result.data.data.bankId || "",
                    bankerName: result.data.data.bankerId || "",
                    bankerMobileNo: row.bankerMobileNo || "",
                    loanAccountNo: result.data.data.loanAccountNo || null,
                    loanAmount: result.data.data.loanAmount || null,
                    sanctionLetter: typeof result.data.data.sanctionLetterUrl === "string"
                    ? {
                        file : null,  // no file blob available
                        name: "",
                        url: result.data.data.sanctionLetterUrl || null   // no file blob available
                        }
                    : row.sanctionLetter
                });
            } catch (e) {
                console.error("Failed to fetch home loan details: " + (e || ""));
                toast.error("Home loan details does not exist for this unit.. Please add home loan details first!");
                return;
            }
        }
        else{               
            setBankForm({
                flatNo: row.flatNo || "", //display flat no but pass unit id in API call for backend reference
                nameOfAllottee: row.nameOfAllottee || "",
                bankName: row.bankName || "",
                bankerName: row.bankerName || "",
                bankerMobileNo: row.bankerMobileNo || "",
                loanAccountNo: row.loanAccountNo || null,
                loanAmount: row.loanAmount || null,
                sanctionLetter: typeof row.sanctionLetter === "string"
                ? {
                    file : null,  // no file blob available
                    name: row.sanctionLetter,
                    url: null   // no file blob available
                    }
                : row.sanctionLetter
            });
        }        
        setOpenBankForm(true);
    };
    
    const validateBankForm = (data) => {
        const errors = {};

        if (!data.bankName) {
            errors.bankName = "Please select bank name";
        }

        if (!data.bankerName) {
            errors.bankerName = "Please select banker name";
        }

        if(!data.loanAmount){
            errors.loanAmount = "Loan amount is required";
        }
        else if (data.loanAmount && isNaN(data.loanAmount)) {
            errors.loanAmount = "Loan amount must be a number greater than zero";
        }

        let loanAccountError = validateByType("loanAccountNo", data.loanAccountNo);
        if(loanAccountError) {
            errors.loanAccountNo = loanAccountError;
        }

        if (!data?.sanctionLetter?.file) {
            errors.sanctionLetter = "Sanction letter is required";
        }

        return errors;
    };

    const handleFormChange = (field, value) => {
        setBankForm(prev => ({ ...prev, [field]: value }));
    };

    const handleSelectChange = (field, value, isRequired, label) => {
        if((value === "" || value === null || value === undefined) && isRequired === true){
            setErrors(prev => ({...prev, [field]: "Please select "+ label}));
            setBankForm(prev => ({ ...prev, [field]:"" }));
            return;
        }        
        else if (value) {
            // remove error if value is selected
            setErrors(prev => ({ ...prev, [field]: "" }));
        }
            if (field === "bankerName") {        
                selectedBank?.bankers?.map(banker => {
                    if(banker.id === value){
                        setBankForm(prev => ({ 
                            ...prev, 
                            bankerMobileNo: banker.mobileNo || "" //display banker mobile no based on selected banker
                         
                        }));
                    }else{
                    setBankForm(prev => ({ 
                            ...prev, 
                            bankerMobileNo: "" //display banker mobile no based on selected banker
                            
                        })); 
                    }   
                });            
            }
        setBankForm(prev => ({ ...prev, [field]: value }));
    };

    // Handler for documents change
    const handleDocChange = (e, fieldName) => {
        const file = e.target.files[0]; // single file
        if (!file) return;

        setBankForm(prev => ({
            ...prev,
            [fieldName]: {
                file: file,
                name: file.name,
                url: "https://sadocs.blob.core.windows.net/docs/sanction_38.pdf"
            }
        }));
    };

    const handleSaveBankDetails = async () => {
        const validationErrors = validateBankForm(bankForm);
        
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors); //show errors in form
            return; //stop saving
        }else{
            setErrors({});
        }

        try{
            //add home loan details API call
            setLoading(true);
            const payload = {
                id: (mode === "edit" || editLoanId) ? editLoanId : 0, //pass id 0 at add home loan details and editLoanId at edit home loan details
                unitId: selectedRow.unitId,
                bankId: bankForm.bankName,
                bankerId: bankForm.bankerName,
                loanAccountNo: toNumber(bankForm.loanAccountNo),
                loanAmount: toNumber(bankForm.loanAmount),
                hardCopyCollected: true,
                sanctionLetterUrl: bankForm.sanctionLetter.url,
                lastUpdatedDate: new Date().toISOString()
            };
            const result = (mode === "edit" || editLoanId) ? await dispatch(editHomeLoanApplication(payload)).unwrap() : await dispatch(addHomeLoanApplication(payload)).unwrap();

            setEditLoanId(result?.data); // set the returned id from API to state
           
            if(result?.message)
                toast.success(result.message);
             
            setOpenBankForm(false); 
            setSelectedRow(null);
            setBankForm(initialFormState);
            // ✅ refetch list after update
            dispatch(fetchHomeLoanDetails(searchTerm, fromDate, toDate, currentPage, newPageSize));

        }
        catch(e){
            console.error("Failed to add / update home loan details: " + (e?.message || ""));
        }
        finally{
            setLoading(false);
        }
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

    // Pagination handlers
    const handlePageChange = async (page) => {
        setCurrentPage(page);        
    };

    // Navbar handlers
    const handleSearchInputChange = (e) => {
        const val = e?.target?.value ?? e ?? "";
        setSearchTerm(String(val));        
    };

    const getAndSetList = () => {        
        fetchHomeLoanDetails(searchTerm, fromDate, toDate, currentPage, newPageSize);        
    };    

    //call this function after delete is successful in BookingFormTable component 
    const handleDeleteSuccess = () => {        
        fetchHomeLoanDetails(searchTerm, fromDate, toDate, currentPage, newPageSize);
    };

    const form = {
        input: [
            {
                name: "flatNo",
                label: "Flat No",
                type: "input",
                value: bankForm.flatNo,
                onChange: (e) => handleFormChange("flatNo", e.target.value),
                errorMsg: errors.flatNo,
                class: "half-width",
                disabled: true
            },
            {
                name: "nameOfAllottee",
                label: "Name of Allottee",
                type: "input",
                value: bankForm.nameOfAllottee,
                onChange: (e) => handleFormChange("nameOfAllottee", e.target.value),
                errorMsg: errors.nameOfAllottee,
                class: "half-width",
                disabled: true
            },
            {
                name: "bankName",
                label: "Bank Name",
                type: "selectbox",
                placeholder: "Search Bank Name",
                class: "half-width",
                selectedOptionList: bankAssetTypeList,
                onChange: (selectedOption) => handleSelectChange("bankName", selectedOption ? selectedOption.value : null, true, "bank name"), 
                value: bankForm.bankName || null,
                errorMsg: errors.bankName,
                required: "*"
            },
            {
                name: "bankerName",
                label: "Banker Name",
                type: "selectbox",
                placeholder: "Search Banker Name",
                class: "half-width",
                selectedOptionList: bankerAssetTypeList,
                onChange: (selectedOption) => handleSelectChange("bankerName", selectedOption ? selectedOption.value : null, true, "banker name"), 
                value: bankForm.bankerName || null,
                errorMsg: errors.bankerName,
                required: "*"
            },
            {
                name: "bankerMobileNo",
                label: "Banker Mobile No",
                type: "input",
                value: bankForm.bankerMobileNo,
                onChange: (e) => handleFormChange("bankerMobileNo", e.target.value),
                errorMsg: errors.bankerMobileNo,
                class: "half-width",
                disabled: true
            },
            {
                name: "loanAccountNo",
                label: "Loan Account No",
                type: "input",
                value: bankForm.loanAccountNo,
                onChange: (e) => handleFormChange("loanAccountNo", e.target.value),
                errorMsg: errors.loanAccountNo,
                class: "half-width",
                max: 13,
                required: "*"
            },
            {
                label: "Loan Amount",
                name: "loanAmount",
                type: "input",
                value: bankForm.loanAmount,
                onChange: (e) => handleFormChange("loanAmount", e.target.value),
                errorMsg: errors.loanAmount,
                class: "half-width",
                max: 8,
                required: "*"
            },
            {   name: "sanctionLetter", 
                label: "Sanction Letter", 
                type: "file",
                fileName: bankForm?.sanctionLetter?.file || bankForm?.sanctionLetter?.url,
                fileChange: (e) => handleDocChange(e,'sanctionLetter'),
                class: "half-width",                    
                errorMsg: errors.sanctionLetter,
                required: "*"
            }
        ],
        button: [
            {
                type: "primary",
                label: "Close",
                onClick: () => setOpenBankForm(false)
            },
            { 
                type: "secondary", 
                label: "Submit", 
                onClick: handleSaveBankDetails 
            }
        ]
    };

    return (
        <>
        <div className="container my-2">
            {loading && (  
                        <Loader />            
            )}
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1" style={{ width: "100%" }}>
                    {/* Tabs Header */}
                    <div className="tabs-container mb-2" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>                    
                            <div
                                key="homeLoan"
                                className="tabs-clicked"
                                style={{ cursor: 'pointer' }}
                            >
                                {t("loan.home")}
                            </div>                       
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
                                <HomeLoanTable
                                    paginationMode="server"
                                    currentPage={currentPage}
                                    totalItems={totalItems}
                                    pageSize={newPageSize}
                                    data={bookings}
                                    loading={bookingLoading}
                                    onPageChange={handlePageChange}    
                                    onEditBankDetails={handleOpenBankForm}    
                                    bankList={bankList}     
                                    bankerList={bankerAssetTypeList}   
                                    onDeleteSuccess={handleDeleteSuccess}                       
                                /> 
                        <Dialog
                        open={openBankForm}
                        onClose={() => setOpenBankForm(false)}
                        fullWidth 
                        maxWidth="md"                       
                        >
                        <DialogTitle className="dialog-title">{mode === "edit" ? "Edit" : "Add"} Home Loan Details
                            <IconButton
                                aria-label="close"
                                onClick={() => setOpenBankForm(false)}
                                sx={{
                                    color: '#fff'
                                }}
                            >
                                <CloseIcon />
                            </IconButton>
                        </DialogTitle>
                        <DialogContent>
                            <InputFormCreator form={form} />
                        </DialogContent>
                        <DialogActions />
                        </Dialog>
            </div>
        </>
    );
};

export default HomeLoanApplicability;
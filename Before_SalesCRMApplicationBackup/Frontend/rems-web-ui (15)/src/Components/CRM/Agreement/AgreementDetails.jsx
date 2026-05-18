import { useEffect, useMemo, useState, useCallback} from "react";
import NavigationBar from "../../Constants/navbar/index";
import Button from "../../Constants/Button/index";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { useDispatch, useSelector } from "react-redux";
import useDebounce from "../../Constants/Hooks/useDebounce";
import DialogComponent from "../../Constants/CommonViewDialog/DialogComponent";
import InputFormCreator from "../../Constants/InputFormCreator/index";
import { validateByType } from "../../Constants/Utils/index";
import { formatDate } from "../../Constants/Utils/index";
import {
    fetchAgreements, 
    selectAgreementsLoading,
    selectAllAgreements,
    selectTotalCount,
    fetchAgreementsPOA,
    fetchAgreementsLocation,
    scheduleAgreement,
    viewAgreementChecklist,
    editAgreementChecklist
} from "../Agreement/agreementSlice";
import Loader from "../../Constants/Loader";
import AgreementTable from "./AgreementTable";
import { getAgreementPOAAPI } from "../../BaseCommunication/action";
import {dateFetch} from "../../Constants/Utils/index";

const AgreementDetails = () => {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const agreementLoading = useSelector(selectAgreementsLoading);
    const agreements = useSelector(selectAllAgreements);
    const totalItems = useSelector(selectTotalCount);
    const memoData = useMemo(() => agreements, [agreements]);
    const [searchTerm, setSearchTerm] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [currentPage, setCurrentPage] = useState(0);
    const [newPageSize, setNewPageSize] = useState(10);
    const [poaData, setPOAData] = useState([]);
    const [location, setLocation] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [checklistData, setChecklistData] = useState([]);

    const debouncedSearch = useDebounce(searchTerm, 500);

    const fetchAgreementDetails = useCallback(
        (debouncedSearch, fromDate, toDate, currentPage, newPageSize) => {
            const startDate = fromDate ? dateFetch(fromDate) : "";
            const endDate = toDate ? dateFetch(toDate) : "";

            dispatch(
            fetchAgreements({
                searchText: debouncedSearch,
                fromDate: startDate,
                toDate: endDate,
                pageNo: currentPage,
                pageSize : newPageSize
            })
            );
        },
        [dispatch]
    );

    //called useEffect for initial render of agreements list
    useEffect(() => {
        fetchAgreementDetails(debouncedSearch, fromDate, toDate, currentPage, newPageSize);
    }, [debouncedSearch, toDate, currentPage, newPageSize]);

    // Refetch when page size changes; reset to first page
    useEffect(() => {        
        if (currentPage !== 0)    
            setCurrentPage(0);         
    }, [newPageSize, debouncedSearch, toDate]);

    const fetchPoaLocData = async () => {
        try {
            const poaRes = await dispatch(fetchAgreementsPOA({ propertyId : 1 })).unwrap();            
            setPOAData(poaRes);            
        } 
        catch (err) {
            toast.error("Failed to fetch POA details");
        }        

        try{
            const locRes = await dispatch(fetchAgreementsLocation({ propertyId : 1 })).unwrap();            
            setLocation(locRes);
        }
        catch (err) {
            toast.error("Failed to fetch location");
        }   
    };

    const scheduleAgreements = async (selectedAgreementId, payload) => {
        try {
            const res = await dispatch(scheduleAgreement({agreementId : selectedAgreementId, payload : payload })).unwrap();
            if(res)
                toast.success(res?.message || "Updated agreement details");        
        } 
        catch (err) {
            toast.error(err?.message || "Failed to schedule agreement");
        }  
    };

    const viewChecklist = async (agreementId) => {
        try {
            const result = await dispatch(viewAgreementChecklist({ agreementId : agreementId })).unwrap();    
            setChecklistData(result);   
            return result;         
        } 
        catch (err) {
            toast.error("Failed to fetch checklist details");
            return false;
        }           
    };

    const editChecklist = async (agreementId, payload) => {
        try {
            const result = await dispatch(editAgreementChecklist({ agreementId : agreementId, payload : payload })).unwrap(); 
            if(result?.data)   
                toast.success(result?.message);  
            return result?.data;
        } 
        catch (err) {
            toast.error("Failed to edit checklist details");
        }           
    };

    const handlePageChange = async (page) => {
        setCurrentPage(page);        
    };

    // Navbar handlers
    const handleSearchInputChange = (e) => {
        const val = e?.target?.value ?? e ?? "";
        setSearchTerm(String(val));        
    };

    const getAndSetList = () => {        
        fetchAgreementDetails(debouncedSearch, fromDate, toDate, currentPage, newPageSize);        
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

    return (
        <>
        <div className="container my-2">            
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1" style={{ width: "100%" }}>
                    {/* Tabs Header */}
                    <div className="tabs-container mb-2" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>                    
                            <div
                                key="agreement"
                                className="tabs-clicked"
                                style={{ cursor: 'pointer' }}
                            >
                                {t("agreement")}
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
                                    showDateFilters={true}
                                />
                            </div>
                        </div>
                                <AgreementTable
                                    paginationMode="server"
                                    currentPage={currentPage}
                                    totalItems={totalItems}
                                    pageSize={newPageSize}
                                    data={memoData}
                                    loading={agreementLoading}
                                    onPageChange={handlePageChange}    
                                    openScheduleModal={fetchPoaLocData}  
                                    poaData={poaData}     
                                    location={location}      
                                    OnScheduleAgreement={scheduleAgreements}    
                                    openChecklistModal={viewChecklist}
                                    checklistData={checklistData}
                                    OnEditChecklist={editChecklist}
                                />                         
            </div>
        </>
    );
};

export default AgreementDetails;                                                                                                            
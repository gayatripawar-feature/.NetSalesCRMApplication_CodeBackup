import { useState, useCallback, useMemo, useEffect } from "react";
import GridPagination from "../../Constants/GridPagination/index.jsx";
import {IconButton, Tooltip,Typography, Box, Dialog, DialogTitle, DialogContent, DialogActions, Button} from "@mui/material";
import {  Edit, WhatsApp, Email, Delete} from "@mui/icons-material";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import { toast } from 'react-toastify';
import DraftsIcon from '@mui/icons-material/Drafts';
import DescriptionIcon from "@mui/icons-material/Description";
import EventIcon from "@mui/icons-material/Event";
import AssignmentTurnedIn from "@mui/icons-material/AssignmentTurnedIn";
import { useDispatch, useSelector } from "react-redux";
import InputFormCreator from "../../Constants/InputFormCreator/index";
import DialogComponent from "../../Constants/CommonViewDialog/DialogComponent";
import { useContext } from "react";
import { SessionContext } from "../../SessionContext";
import Constants, {salesIdToNameMap} from "../../Constants";
import { barLabelClasses } from "@mui/x-charts";
import { formatDate,formatTime, dateFetch } from "../../Constants/Utils";
import { fi } from "date-fns/locale";
import {toUtcDateString} from "../../Constants/Utils/index";

const AgreementTable = ({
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
    data,
    loading,
    openScheduleModal,
    poaData,
    location,
    OnScheduleAgreement,
    openChecklistModal,
    checklistData,
    OnEditChecklist
}) => {
        const initialScheduleForm = {
            location: "", 
            poaHolder: "", 
            agreementDate: null, 
            agreementTime: null
        };

        const initialErrors = {
            location: "", 
            poaHolder: "", 
            agreementDate: "", 
            agreementTime: ""
        };
        
        const dispatch = useDispatch();        
        const session = useContext(SessionContext);
        const [checklistModal, setChecklistModal] = useState(false);
        const [scheduleModal, setScheduleModal] = useState(false);
        const [scheduleForm, setScheduleForm] = useState(initialScheduleForm);
        const [errors, setErrors] = useState(initialErrors);
        const [selectedAgreementId, setSelectedAgreementId] = useState(null);
        const [checklistForm, setChecklistForm] = useState({});

        useEffect(() => {
            if (checklistData?.length) {
                const initialState = checklistData.reduce((acc, item) => {
                    acc[item.checklistId] = item.isCompleted;
                    return acc;
                }, {});

                setChecklistForm(initialState);
            }
        }, [checklistData]);

        useEffect(()=>{
            if(scheduleModal)                
                openScheduleModal(); //call callback function from parent
        }, [scheduleModal]);

        const handleScheduleClick = (agreementId) => {
            setSelectedAgreementId(agreementId); //store id
            setScheduleModal(true); //open modal
        };

        const handleChecklistClick = (agmtId) => {
            setSelectedAgreementId(agmtId);
            //API call for view agreement checklist
            try{
                openChecklistModal(agmtId);
            }catch(err){
                toast.error("Error opening checklist modal");
            }           
            setChecklistModal(true);
        };

        const ActionCell = useCallback(({ item, index }) => {
            return (
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                <Tooltip title="Generate Agreement" arrow>
                    <span>
                    <IconButton
                    sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                    >
                        <DescriptionIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                    </span>
                </Tooltip>
                <Tooltip title="Schedule Agreement" arrow>
                    <span>
                    <IconButton
                    sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                    onClick={() => handleScheduleClick(item.agreementId)}
                    >
                        <EventIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                    </span>
                </Tooltip>
            </div>
            );
        }, []);

        const actionCellRenderer = useCallback((params) => {
            const idx = params?.rowIndex ?? 0;
            return <ActionCell item={params?.data} index={idx} />;
        }, []);

        const checklistRenderer = useCallback((params) => {
            return (
                 <Tooltip
                    title={"Checklist before agreement"}
                    arrow
                >
                    <AssignmentTurnedIn
                    style={{
                        color: "black",
                        cursor: "pointer",
                        fontSize: "22px",
                        alignItems: "center"
                    }}
                    onClick={() => handleChecklistClick(params?.data?.agreementId)}
                    />        
                </Tooltip>   
            );
        });

        const agreementColumnDefs = useMemo(() => [
            { headerName: "ACTIONS", field: "actions", width: 130, cellRenderer: actionCellRenderer },
            { headerName: "FLAT NO.", field: "flatNo", width: 100 },
            { headerName: "NAME OF ALLOTEE", field: "allotteeName", width: 200 },
            { headerName: "RATE", field: "rate", width: 100 },
            { headerName: "AGREEMENT VALUE", field: "agreementValue", width: 200 },
            { headerName: "BOOKING DATE", field: "bookingDate", width: 200, valueFormatter: (p) => formatDate(p.value) },
            { headerName: "AGREEMENT STATUS", field: "agreementStatus", width: 200 },
            { headerName: "CHECKLIST STATUS", field: "checklistStatus", width: 200 },
            { 
                headerName: "CHECKLIST BEFORE AGREEMENT", 
                field: "checklists", 
                width: 250, 
                cellStyle: {
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center"
                }, 
                cellRenderer: checklistRenderer 
            },
            { headerName: "AGREEMENT LOCATION", field: "agreementLocation", width: 200 },
            { headerName: "AGREEMENT DATE", field: "agreementDate", width: 200, valueFormatter: (p) => dateFetch(p.value)},
            { headerName: "AGREEMENT TIME", field: "agreementTime", width: 200, valueFormatter: (p) => formatTime(p.value) },
            { headerName: "DEVELOPER POA HOLDER", field: "poaHoldersNames", width: 200 },
            { headerName: "LAST UPDATED BY", field: "lastUpdatedBy", width: 200 }
        ], [actionCellRenderer]);

        const effectiveRowData = Array.isArray(rowData) && rowData.length > 0
        ? rowData
        : Array.isArray(data)
        ? data
        : [];
        const effectiveTotalItems = totalItems ?? effectiveRowData.length;
        const effectiveLoading = loading || isLoading;

        const mappedRowData = effectiveRowData.map((item) => {
            const booking = item?.booking ? item?.booking : {};
            const unit = item?.unit ? item?.unit : {};
            const checklists = item?.checklists ? item?.checklists : {};
            const  salesName = salesIdToNameMap.find((sales) => sales.id === item?.lastUpdatedBy)?.name ?? item?.lastUpdatedBy;

            return {
                agreementId: item?.agreementId,
                flatNo: unit?.flatNo,
                allotteeName: booking?.allotteeName,
                rate: booking?.rate,
                agreementValue: booking?.agreementValue,
                bookingDate: booking?.bookingDate,
                agreementStatus: item?.agreementStatus,
                checklistStatus: item?.checklistStatus,
                checklists: "", //display checklist icon and call get checklists API in useEffect for displaying checklists in modal
                agreementLocation: item?.agreementLocation,
                agreementDate: item?.agreementDate,
                agreementTime: item?.agreementTime,
                poaHoldersNames: item?.poaHoldersNames,
                lastUpdatedBy:  salesName,
                _raw: item
            }
        });

        const handleSelectChange = (field, value, label) => {
            if(value === "" || value === null || value === undefined){
                setErrors(prev => ({...prev, [field]: "Please select " + label}));
                return;
            }        
            else if (value) {
                setErrors(prev => ({ ...prev, [field]: "" }));
            }

            if (field === "agreementDate") {
                const formatted = value ? value.split("T")[0] : "";
                setScheduleForm(prev => ({ ...prev, [field]: formatted }));
            }else{
                setScheduleForm(prev => {
                    const updated = { ...prev, [field]: value };
                    return updated;
                });
            }
        };

        const validateForm = (scheduleForm) => {
            const newErrors = {};
            if (!scheduleForm.location)
                newErrors.location = "Please select location";     

            if(!scheduleForm.poaHolder)
                newErrors.poaHolder = "Please select poa holder";

            if(!scheduleForm.agreementDate)
                newErrors.agreementDate = "Please select date";

            if(!scheduleForm.agreementTime)
                newErrors.agreementTime = "Please select time";

            if (Object.values(newErrors).some(Boolean)){
                setErrors(prev => ({ ...prev, ...newErrors }));         
                return false;            
            }   
        
            return true;     
        };

        const handleSubmit = async () => {
            const result = validateForm(scheduleForm);

            const payload = {
                agreementId: setSelectedAgreementId,
                agreementStatus: "",
                agreementDateTime: toUtcDateString(scheduleForm.agreementDate),
                approvedBy: "",
                approvedDate: toUtcDateString(scheduleForm.agreementDate),
                remarks: "",
                agreementLocationId: scheduleForm.location,
                assignedPOAId: scheduleForm.poaHolder,
                lastUpdatedBy: session.id
            };

            if(!result){
                toast.error("Please fill all required fields");
                return;
            }
                //API call for schedule agreement
                try{
                    await OnScheduleAgreement(selectedAgreementId, payload);                    
                }catch(err){
                    toast.error("Failed to schedule agreement");                    
                }    
                setScheduleModal(false);
                setScheduleForm(initialScheduleForm);        
        };

        const handleSaveChecklist = async () => {
            if (Object.keys(checklistForm).length === 0){
                toast.error("Cannot save empty checklist");   
                setChecklistModal(false);
                return;
            }
  
            const payload = {
                checklistItems: Object.keys(checklistForm).map((key) => ({
                    checklistId: Number(key),
                    isCompleted: checklistForm[key]
                }))
            };
            try{
                await OnEditChecklist(selectedAgreementId, payload);
            }catch(err){
                toast.error("Failed to save agreement checklist");                    
            }   
            setChecklistModal(false);
            setChecklistForm({});
        };

        const poaList = (poaData || [])?.map((poa) => ({value: poa.poaId, label: poa.name}));
        const locationList = (location || [])?.map((loc) => ({value: loc.locationId, label: loc.address}));

        const fields = {
                    input: [
                        {
                            name: "location",
                            label: "Select Location",
                            type: "selectbox",
                            placeholder: "Select Location",                
                            selectedOptionList: locationList,                            
                            onChange: (selectedOption) => handleSelectChange("location", selectedOption ? selectedOption.value : null, "location"),
                            value: scheduleForm.location || null,
                            errorMsg: errors.location, 
                            required: "*"   
                        },
                        {
                            name: "poaHolder",
                            label: "Select POA Holder",
                            type: "selectbox",
                            placeholder: "Select POA Holder",                
                            selectedOptionList: poaList,
                            value: scheduleForm.poaHolder ?? null,
                            onChange: (selectedOption) => handleSelectChange("poaHolder", selectedOption ? selectedOption.value : null, "poa holder"),
                            errorMsg: errors.poaHolder, 
                            required: "*"   
                        },
                        {   name: "agreementDate", 
                            label: "Select Date", 
                            type: "date", 
                            value: scheduleForm.agreementDate ? new Date(scheduleForm.agreementDate) : "",
                            onChange: (date) => handleSelectChange("agreementDate", date ? date.toISOString() : "", "date"),
                            errorMsg: errors.agreementDate,         
                            required: "*"
                        },
                        {
                            name: "agreementTime",
                            label: "Select Time",
                            type: "time",
                            placeholder: "Select Time", 
                            value: scheduleForm.agreementTime ?? "",
                            onChange: (e) => handleSelectChange("agreementTime", e.target.value ? e.target.value : "", "time"),
                            class: "time-field",
                            errorMsg: errors.agreementTime, 
                            required: "*"   
                        }
                    ]
        };

        const handleStatusChange = (checklistId, checked) => {
            setChecklistForm(prev => ({ ...prev, [checklistId]: checked }));
        };

        // map to form fields
        const checkFields = {
                    input: 
                    checklistData.map((item) => ({
                    type: "checkbox",
                    name: item.checklistId, // unique field name
                    label: item.name,
                    value: checklistForm[item.checklistId] ?? item.isCompleted,
                    onChange: (e) => handleStatusChange(item.checklistId, e.target.checked)
                }))           
        };

        return (
            <>       
                <div style={{ height: "400px" }}>
                    <GridPagination
                      columnDefs={agreementColumnDefs}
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
                    open={checklistModal}                                                                                                                                                  
                    title="Before Agreement Checklist"
                    onClose={() => setChecklistModal(false)}                    
                    cancelText="Cancel"
                    submitText="Save"  
                    onSubmit={handleSaveChecklist}         
                >          
                    <InputFormCreator form={checkFields} />    
                </DialogComponent>

                <DialogComponent
                    open={scheduleModal}                                                                                                                                                  
                    title="Schedule Agreement"
                    onClose={() => setScheduleModal(false)}                    
                    cancelText="Cancel"
                    submitText="Submit"    
                    onSubmit={handleSubmit}            
                >       
                    <InputFormCreator form={fields} />     
                </DialogComponent>  
            </>
        );
};

export default AgreementTable;
import { useState, useEffect, useMemo } from "react";
import GridPagination from "../Constants/GridPagination/index";
import {IconButton, Tooltip} from "@mui/material";
import { Edit, Delete, Add } from "@mui/icons-material";
import Constants from "../Constants";
import { toast } from "react-toastify";
import DialogComponent from "../Constants/CommonViewDialog/DialogComponent";
import InputFormCreator from "../Constants/InputFormCreator/index";
import { validateByType, getFileNameFromUrl } from "../Constants/Utils/index";
import StatusToggleRenderer from "../Constants/ToggleSwitch/StatusToggleRenderer";
import ViewIconRenderer from "../Constants/ViewIconRenderer/index";
import CommonViewDialog from "../Constants/CommonViewDialog/index";
import { useDispatch, useSelector } from "react-redux";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import {DOWNLOAD_APF_LETTER} from "../BaseCommunication/constants";
import {fetchBankers, selectBankersByBankId} from "./bankSlice";

const createInitialBanker = () => ({
    bankerName: "", 
    mobileNo: "", 
    bankId: "", 
    isActive: true,
    lastUpdatedDate: new Date().toISOString()
  });

const createEditBanker = () => ({
    id: null,
    bankerName: "", 
    mobileNo: "", 
    bankId: null, 
    isActive: true
});

// Banker Details Table builds the column definitions internally and renders GridPagination

const BankerDetailsTable = ({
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
    onDelete,
    createInitialBank,
    search,
    totalCount,
    OnEditBanker,
    OnDeleteBanker,
    OnEditBank,
    OnSubmitBanker
}) => {
    const dispatch = useDispatch();
    const banks = useSelector(state => state.banks.entities);
    
    const [bankForm, setBankForm] = useState(createInitialBank());
    const [errors, setErrors] = useState({});
    const [showBankModal, setShowBankModal] = useState(false);
    const [editingBankId, setEditingBankId] = useState(null);   
    const [bankerForm, setBankerForm] = useState(createInitialBanker());
    const [bankerErrors, setBankerErrors] = useState({});
    const [showBankerModal, setShowBankerModal] = useState(false);
    const [bankId, setBankId] = useState(null);   
    const [openModal, setOpenModal] = useState(false);
    const [openEditDialog, setOpenEditDialog] = useState(false);
    const [editBankerForm, setEditBankerForm] = useState(createEditBanker());
    const [editBankerErrors, setEditBankerErrors] = useState({});
    const [bankerLoading, setBankerLoading] = useState(false);
    const [apfLetter, setAPFLetter] = useState({
                                        file: null,        // new uploaded file (File object)
                                        fileName: "",      // existing file name from backend
                                        fileUrl: ""
                                    });

    useEffect(() => {
        if (bankId) {
            dispatch(fetchBankers({ bankId, page: 0, pageSize: 10 }))
            .unwrap()
            .finally(() => setBankerLoading(false));    
        }
    }, [bankId, dispatch]);
    
    const bankers = useSelector(selectBankersByBankId(bankId));
    
    const mappedBankers = useMemo(() => {
        return bankers.map(b => ({
            ...b,
            bankName: banks?.[b.bankId]?.name || ""
        }));
    }, [bankers, banks]);

    // Handler for documents change
    const handleDocChange = (e, fieldName) => {
            const file = e.target.files[0]; // single file
            
            if (!file) return;

            setAPFLetter({
                file: file,
                fileName: file.name,
                fileUrl: ""
            });

            // Clear validation error for this field if it exists
            setErrors(prevErrors => ({
                ...prevErrors,
                [fieldName]: ""
            }));
    };

    const inputForm = {
        input: [
            {
                name: "bankName",
                label: "Bank Name",
                type: "input",               
                placeholder: "Please enter bank name",                
                value: bankForm.bankName || "",
                onChange: (e) => handleInputChange("bankName", e.target.value),
                errorMsg: errors.bankName, 
                required: "*"   
            },
            {
                name: "branch",
                label: "Branch Name",
                type: "input",
                placeholder: "Please enter branch name",                
                value: bankForm.branch || "",
                onChange: (e) => handleInputChange("branch", e.target.value),
                errorMsg: errors.branch, 
                required: "*"   
            },
            { 
                name: "bankAddress",
                label: "Bank Address",
                type: "input",
                placeholder: "Please enter bank address",                
                value: bankForm.bankAddress || "",
                onChange: (e) => handleInputChange("bankAddress", e.target.value),
                errorMsg: errors.bankAddress, 
                required: "*" 
            },
            { 
                name: "ifscCode",
                label: "IFSC Code",
                type: "input",
                max: 11,
                placeholder: "Please enter IFSC code",                
                value: bankForm.ifscCode || "",
                onChange: (e) => handleInputChange("ifscCode", e.target.value),
                errorMsg: errors.ifscCode, 
                required: "*" 
            },            
            { 
                name: "apfLetter",
                label: "APF Letter",
                type: "file",  
                fileName: apfLetter?.file || apfLetter?.fileName,
                fileChange: (e) => handleDocChange(e,'apfLetter'),
                errorMsg: errors.apfLetter,
                required: "*"
            },
            { 
                name: "isActive",
                label: "Is Active",
                type: "checkbox",       
                class: "half-width",       
                value: bankForm.isActive || false,
                onChange: (e) => handleInputChange("isActive", e.target.checked)
            }            
        ]
    };

    const bankerInputForm = {
        input: [
            {
                name: "bankerName",
                label: "Banker Name",
                type: "input",
                placeholder: "Please enter banker name",
                value: bankerForm.bankerName || "",
                onChange: (e) => handleBankerInputChange("bankerName", e.target.value),
                errorMsg: bankerErrors.bankerName,
                required: "*"
            },
            {
                name: "mobileNo",
                label: "Mobile Number",
                type: "input",
                max: 10,
                placeholder: "Please enter mobile number",
                value: bankerForm.mobileNo || "",
                onChange: (e) => handleBankerInputChange("mobileNo", e.target.value),
                errorMsg: bankerErrors.mobileNo,
                required: "*"
            }
        ]
    };

    const bankAssetTypeList =  data?.map(bank => ({
                                        value: bank.id,
                                        label: bank.bankName
                                    }));

    const EditBankerInputForm = {
        input: [            
            {
                name: "bankerName",
                label: "Banker Name",
                type: "input",
                placeholder: "Please enter banker name",
                value: editBankerForm.bankerName || "",
                onChange: (e) => handleBankerEditChange("bankerName", e.target.value),
                errorMsg: editBankerErrors.bankerName,
                required: "*"
            },
            {
                name: "mobileNo",
                label: "Mobile Number",
                type: "input",
                max: 10,
                placeholder: "Please enter mobile number",
                value: editBankerForm.mobileNo || "",
                onChange: (e) => handleBankerEditChange("mobileNo", e.target.value),
                errorMsg: editBankerErrors.mobileNo,
                required: "*"
            },
            {
                name: "bankId",
                label: "Bank Name",
                type: "selectbox",
                placeholder: "Search Bank Name",               
                selectedOptionList: bankAssetTypeList,                    
                onChange: (selectedOption) => handleBankerEditChange("bankId", selectedOption ? selectedOption.value : null), 
                value: editBankerForm.bankId || "",
                errorMsg: editBankerErrors.bankId,
                required: "*"
            },
            {
                name: "isActive",
                label: "Is Active",
                type: "checkbox",              
                value: editBankerForm.isActive || false,
                onChange: (e) => handleBankerEditChange("isActive", e.target.checked)            
            }            
        ]
    };

    const handleViewBankers = async (data) => {
        const bankId = data?.id ?? data?.bankId;
        if(!bankId){
            toast.error("Bank id not found for viewing bankers");
            return;
        }
        setBankId(bankId);
        setOpenModal(true);
        if(mappedBankers)
            setBankerLoading(false);
        else
            setBankerLoading(true);       
    };
    
    const handleActionClick = (type, rowData) => {        
        if (type === "viewBankers")
            handleViewBankers(rowData); 
    };
   
    const bankerColumnDefs = [
        {   
            headerName: "Actions",
            field: "actions",
            width: 150,
            cellRenderer: (params) => {
                const idx = params?.rowIndex ?? 0;
                return <ActionCellBanker item={params?.data} index={idx} />;
            }
        },
        { headerName: "Bank Name", field: "bankName", width: 180 },
        { headerName: "Banker Name", field: "bankerName", width: 250 },
        { headerName: "Mobile No", field: "mobileNo", width: 180}, 
        { headerName: "Status", field: "isActive", width: 180}        
    ];

    const bankDetailsColumnDefs = useMemo(() => [
        {
            headerName: "Actions",
            field: "actions",
            width: 110,
            cellRenderer: (params) => {
                const idx = params?.rowIndex ?? 0;
                return <ActionCell itemId={params?.data?.id} index={idx} />;
            }
        },
        { headerName: "Timestamp", field: "timestamp", width: 180 },
        { headerName: "Bank Name", field: "bankName", width: 180 },
        { headerName: "Address", field: "address", width: 180 },
        { headerName: "Branch Name", field: "branch", width: 180},
        { headerName: "IFSC Code", field: "ifscCode", width: 150},
        {   headerName: "APF Letter", 
            field: "apfLetter", 
            width: 100, 
            sortable: false,
            filter: false,
            cellRenderer: (params) => {               
                
                const value = params?.data?.__bank?.documentUrl;

                if (!value) return "-";

                // Case 1: newly uploaded (blob URL)
                if (value) {
                    return (
                    <PictureAsPdfIcon
                        style={{ cursor: "pointer" }}
                        onClick={() => window.open(DOWNLOAD_APF_LETTER(5))}
                    />
                    );
                }

                 // Case 2: existing file (string or backend filename)
                if (typeof value === "string" || value.name) {
                    //toast.info("File will be available after editing bank details");
                    return <PictureAsPdfIcon style={{ color: "#aaa" }} />;
                } 
            }
        },
        {
            headerName: "Status",
            field: "isActive",            
            cellRenderer: StatusToggleRenderer,
            cellRendererParams: { onToggle: onDelete },
            width: 120,
        },
        {   headerName: "Bankers", 
            field: "banker", 
            width: 100,
            sortable: false,
            filter: false,
            suppressMenu: true,
            actionType: "viewBankers",
            viewTitle: "View Bankers",
            cellRenderer: ViewIconRenderer 
        }
    ], [openModal, handleViewBankers,bankId, bankers]);

    const handleEditClick = (bankId) => {       
        if (!bankId) {
            toast.error("Bank id not found for editing");
            return;
        }
        setEditingBankId(bankId);
        const bank = banks[bankId];
        //open modal with details of the bank and option to edit
        setBankForm(prev => ({ ...prev, 
            bankName: bank?.name || "", 
            branch: bank?.branch || "", 
            bankAddress: bank?.address || "", 
            ifscCode: bank?.ifscCode || "", 
            isActive: bank?.isActive ?? true
        }));

        setAPFLetter({
            file: null, // no new file yet
            fileName: getFileNameFromUrl(bank?.documentUrl) || "",  // from API
            fileUrl: bank?.documentUrl || ""
        });
        setShowBankModal(true);
    };
    const handleAddBankerClick = (rowId) => {
        const bankId = rowId;  
        if(!bankId){
            toast.error("Bank id not found for adding banker");
            return;
        }
        setBankId(bankId);
        setShowBankerModal(true);
    };
    
    const handleInputChange = (field, value) => {
       
        setBankForm(prev => ({ ...prev, [field]: value })); 
        
        // simple validation example
        setErrors((prev) => {
            const next = { ...prev };
        
            switch (field) {
                case "bankName":
                    next.bankName = validateByType("bankName", value);
                    break;

                case "branch":
                    next.branch = value ? "" : "Branch is required";
                    break;

                case "ifscCode":         
                    next.ifscCode = validateByType("IFSCCode", value);
                break;

                case "bankAddress":
                next.bankAddress = value ? "" : "Address is required";
                break;

                default:
                break;
            }
            return next;
        });
    };

    const handleBankerInputChange = (field, value) => {
    
        setBankerForm(prev => ({ ...prev, [field]: value })); 
       
        setBankerErrors((prev) => {
            const next = { ...prev };
        
            switch (field) {
                case "bankerName":
                    next.bankerName = validateByType("name", value);
                    break;

                case "mobileNo":
                    next.mobileNo = validateByType("mobile", value);
                    break;

                default:
                break;
            }
            return next;
        });
    };

    const handleBankerEditChange = (field, value) => {
        //const value = val?.trim() ?? "";
        setEditBankerForm(prev => ({ ...prev, [field]: value }));
        setEditBankerErrors((prev) => {
            const next = { ...prev };
        
            switch (field) {
                case "bankerName":
                    next.bankerName = validateByType("name", value);
                    break;

                case "mobileNo":
                    next.mobileNo = validateByType("mobile", value);
                    break;

                case "bankId":
                    next.bankId = value ? "" : "Please select bank";
                    break;

                default:
                break;
            }
            return next;
        });
    };

    const validateForm = () => {
          const newErrors = {};
      
          newErrors.bankName = validateByType("bankName", bankForm.bankName);

          if (!bankForm?.branch) newErrors.branch = "Branch is required";

          newErrors.ifscCode = validateByType("IFSCCode", bankForm.ifscCode);

          if (!bankForm?.bankAddress) newErrors.bankAddress = "Address is required";

          if (!apfLetter?.file) newErrors.apfLetter = "Please upload APF letter";
          
          if (Object.values(newErrors).some(Boolean)) {
            setErrors(newErrors);
            toast.error("Please fill all required fields!");
            return false;
          }
          return true;
    };

    const validateBankerForm = () => {
          const newErrors = {};
      
          newErrors.bankerName = validateByType("name", bankerForm.bankerName);
          newErrors.mobileNo = validateByType("mobile", bankerForm.mobileNo);
      
          if (Object.values(newErrors).some(Boolean)) {
            setBankerErrors(newErrors);
            toast.error("Please fill all required fields!");
            return false;
          }
          return true;
    };          

    const validateEditBankerForm = () => {
          const newErrors = {};
      
          newErrors.bankerName = validateByType("name", editBankerForm.bankerName);
          newErrors.mobileNo = validateByType("mobile", editBankerForm.mobileNo);
          newErrors.bankId = editBankerForm.bankId ? "" : "Please select bank";
              
          if (Object.values(newErrors).some(Boolean)) {
            setEditBankerErrors(newErrors);
            toast.error("Please fill all required fields!");
            return false;
          }
          return true;
    };    
    
    const handleSubmit = async () => {  
        
        if (!validateForm()) return;
    
        // Transform form data to API payload
        const payload = {
          id: editingBankId, // include id for updates  
          name: bankForm.bankName,
          branch: bankForm.branch,
          address: bankForm.bankAddress,
          ifscCode: bankForm.ifscCode,
          isActive: bankForm.isActive
        };

        try{         
            const res = OnEditBank(editingBankId, payload, apfLetter); //call parent callback to handle API call and state update             
            
            setShowBankModal(false);
            setBankForm(createInitialBank()); // reset form after submission     
            setAPFLetter({file: null, fileName: "", fileUrl: "" });           
          }
          catch(error){
            toast.error(error?.message || "Failed to update bank details");
        }
    };

    const handleSubmitBanker = async () => {  
        
        if (!validateBankerForm()) return;
    
        // Transform form data to API payload
        const payload = {  
          bankerName: bankerForm.bankerName,
          mobileNo: bankerForm.mobileNo,
          bankId: bankId,
          isActive: bankerForm.isActive,
          lastUpdatedDate: bankerForm.lastUpdatedDate
        };
    
        try{         
            const result = OnSubmitBanker(bankId, payload); //call parent callback to handle API call and state update
            if(result){
                toast.success("Banker added successfully");                  
            } else {
                toast.error("Failed to add banker");
            }      
                setShowBankerModal(false);
                setBankerForm(createInitialBanker()); // reset form after submission   
        }
          catch(error){
            toast.error(error?.message || "Failed to add banker details");
        }
    };   

    //function for populating edit banker form and opening edit dialog
    const handleUpdateBanker = (item) => {        
        setEditBankerForm(prev => ({ ...prev, 
            id: item?.id || null,
            bankerName: item?.bankerName || "",
            mobileNo: item?.mobileNo || "",
            bankId: item?.bankId || null,
            isActive: item?.isActive ?? true
        }));
        setOpenEditDialog(true);
    };

    //function for submitting edit form (passed state data to callback function in parent component)
    const handleEditBankerSubmit = async () => {
        if (!validateEditBankerForm()) return;
        const result = await OnEditBanker(editBankerForm);
        if(result){
            toast.success("Banker details updated successfully");
            setOpenEditDialog(false);
            //clear state values after submission
            setEditBankerForm({
                id: null,
                bankerName: "", 
                mobileNo: "", 
                bankId: null, 
                isActive: true
            });
        }else{
            toast.error("Failed to update banker details");
        }
    };

    const ActionCell = ({ itemId, index }) => (
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <Tooltip title="Edit" arrow>
                <IconButton
                sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                onClick={() => handleEditClick(itemId)}  >
                    <Edit sx={{ fontSize: 18 }} />
                </IconButton>
            </Tooltip>            
            <Tooltip title="Add" arrow>
                <IconButton
                sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                onClick={() => handleAddBankerClick(itemId)}  >
                    <Add sx={{ fontSize: 18 }} />
                </IconButton>
            </Tooltip>
        </div>
    );   

    const ActionCellBanker = ({ item, index }) => (
        <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <Tooltip title="Edit" arrow>
                <IconButton
                sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                onClick={() => handleUpdateBanker(item)}  >
                    <Edit sx={{ fontSize: 18 }} />
                </IconButton>
            </Tooltip>            
            <Tooltip title="Delete" arrow>
                <IconButton
                sx={{ background: Constants.primaryColor, color: "white", borderRadius: "50%", width: 32, height: 32, p: 0.5 }}
                onClick={() => OnDeleteBanker(item)}  >
                    <Delete sx={{ fontSize: 18 }} />
                </IconButton>
            </Tooltip>
        </div>
    );   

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
                    <GridPagination
                      columnDefs={bankDetailsColumnDefs}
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
                      StatusToggleRenderer={StatusToggleRenderer}
                      context={{ handleActionClick }}
                      ViewIconRenderer="ViewIconRenderer"
                    />                   
                </div>       

                {/* <InputFormCreator form={EditBankerInputForm} />  */}

                {/* Displayed Bankers Table  */}     
                    <CommonViewDialog
                        open={openModal}
                        onClose={() => setOpenModal(false)}
                        title="Banker Details"
                        columnDefs={bankerColumnDefs}
                        rowData={mappedBankers}
                        gridConfig={gridConfig}
                        onGridReady={onGridReady}
                        handleOnGridReady={handleOnGridReady}
                        isLoading={bankerLoading}
                        onPageChange={onPageChange}
                        currentPage={0}
                        pageSize={10}
                        btntitle="Add Banker"
                        onclick={() => handleAddBankerClick(bankId)}
                    />               
                    <DialogComponent
                        open={openEditDialog}                                                                                                                                                  
                        title="Edit Banker Details"
                        onClose={() => setOpenEditDialog(false)}
                        onSubmit={handleEditBankerSubmit}
                        cancelText="Cancel"
                        submitText="Edit"
                        >           
                        <InputFormCreator form={EditBankerInputForm} />
                        
                    </DialogComponent> 

                    <DialogComponent
                        open={showBankModal}                                                                                                                                                  
                        title="Edit Bank Details"
                        onClose={() => setShowBankModal(false)}
                        onSubmit={handleSubmit}
                        cancelText="Cancel"
                        submitText="Edit"
                        >           
                        <InputFormCreator form={inputForm} />
                        
                    </DialogComponent>      

                    <DialogComponent
                        open={showBankerModal}                                                                                                                                                  
                        title="Add Banker Details"
                        onClose={() => setShowBankerModal(false)}
                        onSubmit={handleSubmitBanker}
                        cancelText="Cancel"
                        submitText="Submit"
                        >           
                        <InputFormCreator form={bankerInputForm} />
                        
                    </DialogComponent>   
        </>
    );
};

export default BankerDetailsTable;
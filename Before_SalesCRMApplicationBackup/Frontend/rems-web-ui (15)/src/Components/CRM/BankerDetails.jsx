import { useEffect, useMemo, useState} from "react";
import NavigationBar from "../Constants/navbar/index";
import BankerDetailsTable from "./BankerDetailsTable";
import Button from "../Constants/Button/index";
import { toast } from "react-toastify";
import { useDispatch, useSelector } from "react-redux";
import { fetchBanks, setPage, setPageSize, setSearch, selectBankList, selectBanksState, deleteBank, createBank, updateBank, updateBanker, deleteBanker, createBanker, uploadAPFDocument, fetchBankers } from "./bankSlice";
import useDebounce from "../Constants/Hooks/useDebounce";
import DialogComponent from "../Constants/CommonViewDialog/DialogComponent";
import InputFormCreator from "../Constants/InputFormCreator/index";
import { validateByType } from "../Constants/Utils/index";
import { formatDate } from "../Constants/Utils/index";

const sections = [{ id: "bankDetails", name: "Bank Details", label: "Bank Details" }];
  const createInitialBank = () => ({
    bankName: "", 
    branch: "", 
    address: "", 
    ifscCode: "", 
    isActive: true
  });

const BankerDetails = () => {
  const dispatch = useDispatch();
  const { page, pageSize, search, loading, totalCount } = useSelector(selectBanksState);
  const bankList = useSelector(selectBankList);
  const [expandedSection, setExpandedSection] = useState(0);
  // Simple cache flags to avoid redundant network calls
  const [loaded, setLoaded] = useState({ bank: false});  
  const [bankForm, setBankForm] = useState(createInitialBank());
  const [errors, setErrors] = useState({});
  const [showBankModal, setShowBankModal] = useState(false);  
  const [apfLetter, setAPFLetter] = useState({file: null});

  const debouncedSearch = useDebounce(search, 500);

  // initial + whenever controls change
  useEffect(() => {    
    dispatch(fetchBanks({ page, pageSize, search : debouncedSearch }));
  }, [page, pageSize, debouncedSearch]);

  // map API bank objects -> your existing table shape
  const submittedData = useMemo(() => {
    return (bankList || []).map((bank) => {
      const bankers = Array.isArray(bank.bankers) ? bank.bankers : [];
      return {
        // IMPORTANT: keep id for edit
        id: bank.id,

        actions: "0,1,2",
        timestamp: formatDate(bank.lastUpdatedDate),
        bankName: bank.name,
        address: bank.address,
        branch: bank.branch,
        ifscCode: bank.ifscCode,
        isActive: bank.isActive,
        banker : bankers.length,    
        // keep full object available if you want (optional)
        __bank: bank,
      };
    });
  }, [bankList]);
    
  // Because API returns array without totalCount:
  const totalItems = totalCount;

  const handleSearchInputChange = (value) => {
    const val = value ?? "";
    dispatch(setSearch(String(val)));
    dispatch(setPage(0)); // ensure grid page resets
  };

  const handlePageChange = (newPage) => {
    dispatch(setPage(newPage));
  };

  const handlePageSizeChange = (newSize) => {
    dispatch(setPageSize(newSize));
  };

  const getAndSetList = async () => {
    dispatch(fetchBanks({ page, pageSize, search : debouncedSearch }));
  };

  const handleDeleteClick = async (item, newStatus) => {   
        if (!item.id) {
            toast.error("Bank id not found");
            return;
        }          
        try{     
                    if(item?.isActive){             
                      const response = await dispatch(deleteBank({bankId: item.id})).unwrap();
                      if(response){
                          toast.success("Bank status made inactive successfully");     
                      }    
                    }   
                    else{
                      //make status active again
                      const payload = {
                        id: item.id, // include id for updates  
                        name: item.bankName,
                        branch: item.branch,
                        address: item.address,
                        ifscCode: item.ifscCode,
                        isActive: true // set to active
                      };
                      const response = await dispatch(updateBank({bankId: item.id, payload})).unwrap();
                      
                      if(response){
                          toast.success("Bank status made active successfully");   
                      }     
                  }
          }catch(error){
                  toast.error(error?.message || "Failed to update bank status"); 
        }    
        dispatch(fetchBanks({ page, pageSize, search : debouncedSearch }));   
  };

  const handleInputChange = (field, value) => {
    //const value = val?.trim() ?? "";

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

  // Handler for documents change
  const handleDocChange = (e, fieldName) => {
        const file = e.target.files[0]; // single file
        if (!file) return;

        setAPFLetter({file: file});

        // Clear validation error for this field if it exists
        setErrors(prevErrors => ({
            ...prevErrors,
            [fieldName]: ""
        }));
  };

  const validateForm = () => {
      const newErrors = {};
  
      newErrors.bankName = validateByType("bankName", bankForm.bankName);

      if (!bankForm.branch) newErrors.branch = "Branch is required";

      newErrors.ifscCode = validateByType("IFSCCode", bankForm.ifscCode);

      if (!bankForm.bankAddress) newErrors.bankAddress = "Address is required";

      if (!apfLetter?.file) newErrors.apfLetter = "Please upload APF letter";
  
      if (Object.values(newErrors).some(Boolean)) {
        setErrors(newErrors);
        toast.error("Please fill all required fields!");
        return false;
      }
      return true;
  };

  const handleSubmit = async () => {  
    if (!validateForm()) return;

    // Transform form data to API payload
    const payload = {
      name: bankForm.bankName,
      branch: bankForm.branch,
      address: bankForm.bankAddress,
      ifscCode: bankForm.ifscCode,
      isActive: bankForm.isActive
    };

    try{         
        const res = await dispatch(createBank(payload)).unwrap();      
        const bankId = res?.data?.id;
        const formData = new FormData();
        
        formData.append("BankId", bankId);
        formData.append("PropertyId", 1);
        formData.append("File", apfLetter.file);
        formData.append("IsActive", bankForm.isActive);
        formData.append("LastUpdatedDate", new Date().toISOString());
        
        const uploadRes = await dispatch(uploadAPFDocument(formData)).unwrap(); 

        // Toast messages
        if (res?.statusCode === 201) {
            if (uploadRes?.statusCode === 200) {
                toast.success("Bank details added and APF letter uploaded successfully");
            } else {
                toast.warning("Bank details added successfully, but APF letter upload failed");
            }
        } else {
            toast.error("Failed to add bank details and failed to upload apf letter");
        }

        setShowBankModal(false);
        setBankForm(createInitialBank()); // reset form after submission    
        setAPFLetter({file : null});
        dispatch(fetchBanks({ page, pageSize, search: debouncedSearch }));  
      }
      catch(error){
        toast.error(error?.message || "Failed to add bank details");
      }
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
                placeholder: "Please enter IFSC code",      
                max: 11,          
                value: bankForm.ifscCode || "",
                onChange: (e) => handleInputChange("ifscCode", e.target.value),
                errorMsg: errors.ifscCode, 
                required: "*" 
            },
            { 
                name: "apfLetter",
                label: "APF Letter",
                type: "file",  
                fileName: apfLetter?.file || null,
                fileChange: (e) => handleDocChange(e,'apfLetter'),
                class: "half-width",                    
                errorMsg: errors.apfLetter,
                required: "*"
            }        
        ]
  };
  
  const handleEditBanker = async (row) => {
    // Transform form data to API payload
            const payload = {  
              id: row.id, // include id for updates
              bankerName: row.bankerName,
              mobileNo: row.mobileNo,
              bankId: row.bankId,
              isActive: row.isActive
            };
        
            try{         
                const result = await dispatch(updateBanker({ bankId: row.bankId, bankerId: row.id, payload })).unwrap();  
                await dispatch(fetchBankers({ bankId: row.bankId, page: 0, pageSize: 10 })).unwrap();                 
                return result;                               
            }catch(error){
                toast.error(error?.message || "Failed to update banker details");
            }           
  };

  const handleEditBank = async (bankId, payload, apfLetter) => {
    // Implemented edit bank and upload apf letter logic here
    try{
        const res = await dispatch(updateBank({ bankId, payload })).unwrap();  

        if (apfLetter.file) {
          const formData = new FormData();
                      
          formData.append("BankId", bankId);
          formData.append("PropertyId", 1);
          formData.append("File", apfLetter.file);
          formData.append("IsActive", payload.isActive);
          formData.append("LastUpdatedDate", new Date().toISOString());
                      
          const uploadRes = await dispatch(uploadAPFDocument(formData)).unwrap();     

          // Toast messages
          if (res) {
            if (uploadRes?.statusCode === 200) {
              toast.success("Bank details updated and APF letter uploaded successfully");
            } else {
              toast.warning("Bank details updated successfully, but APF letter upload failed");
            }
          } else {
            toast.error("Failed to update bank details and failed to upload apf letter");
          }  
        }
        else 
          toast.success("Bank details updated successfully");
          handlePageChange(0); //this will trigger fetch banks API call
        return true;
    }catch(error){
        toast.error(error?.message || "Failed to update bank details");
    }
  };

  const handleSubmitBanker = async (bankId, payload) => {
    // Implement add banker logic here
    try{
        const result = await dispatch(createBanker({ bankId, payload })).unwrap();    
        await dispatch(fetchBankers({ bankId, page: 0, pageSize: 10 })).unwrap(); 
        return result;
    }catch(error){
        toast.error(error?.message || "Failed to add banker details");
    }
  };

  const handleDeleteBanker = async (row) => {
    // Implement delete banker logic here
    const confirmed = window.confirm("Are you sure you want to delete this banker?");
    if (!confirmed) return;

      try{
          const result = await dispatch(deleteBanker({ bankId: row.bankId, bankerId: row.id })).unwrap(); 
          await dispatch(fetchBankers({ bankId: row.bankId, page: 0, pageSize: 10 })).unwrap();      
          if(result){
              toast.success("Banker status made inactive successfully");
          }
          else{
              toast.error("Failed to delete banker");
          }         
      }catch(error){
          toast.error(error?.message || "Failed to delete banker");
      }    
  };

  return (
    <div className="container my-2">      
                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-1" style={{ width: "100%" }}>
                    {/* Tabs Header */}        
                    <div className="tabs-container mb-2" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {sections.map((tab) => (
                            <div
                                key={tab.id}
                                className={tab.id === sections[expandedSection]?.id ? "tabs-clicked" : "tabs"}
                                // onClick={() => handleTabClick(labelToIndex[tab.id])}
                                style={{ cursor: 'pointer' }}
                            >
                                {tab.name}
                            </div>
                        ))}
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
                                    <Button
                                        title="+ New Bank"
                                        type="secondary"
                                        style={{ width: "auto" }}
                                        onclick={() => setShowBankModal(true)}
                                    />
                              
                            </div>
                          <div style={{ width: "auto" }}>
                            <NavigationBar
                              handleSearchInputChange={(e) => handleSearchInputChange(e.target.value)}
                              newPageSize={pageSize}
                              setNewPageSize={(v) => handlePageSizeChange(v)}
                              getAndSetList={getAndSetList}
                              // keep your date props if you want; not wired to API currently
                              onStartDateChange={() => {}}
                              onEndDateChange={() => {}}
                              startDate={""}
                              endDate={""}
                              onClearDates={() => {}}
                              showDateFilters={false}
                            />
                          </div>
                    </div>
      
                  {expandedSection === 0 && (
                  <>    
                  {/*Bank details table */}                
                    <BankerDetailsTable
                      paginationMode="server"
                      currentPage={page}
                      totalItems={totalItems}
                      pageSize={pageSize}
                      search={search}
                      data={submittedData}
                      loading={loading}
                      onPageChange={handlePageChange}
                      onDelete={handleDeleteClick}
                      createInitialBank={createInitialBank}
                      totalCount={totalCount}
                      OnEditBanker={handleEditBanker}
                      OnDeleteBanker={handleDeleteBanker}
                      OnEditBank={handleEditBank}
                      OnSubmitBanker={handleSubmitBanker}
                    />
                  </>
                  )}

                <DialogComponent
                open={showBankModal}                  
                title="Add Bank Details"
                onClose={() => setShowBankModal(false)}
                onSubmit={handleSubmit}
                cancelText="Cancel"
                submitText="Submit"
                >           
                  <InputFormCreator form={inputForm} />
                   
                </DialogComponent>    
    </div>
  );
};

export default BankerDetails;
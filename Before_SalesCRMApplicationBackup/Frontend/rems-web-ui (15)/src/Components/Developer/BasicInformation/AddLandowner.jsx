import React, { useState, useEffect } from 'react';
import { FaFileAlt  } from "react-icons/fa";
import { AiOutlineUser } from "react-icons/ai";
import { toast } from 'react-toastify';
import Constants from '../../Constants';
import InputFormCreator from '../../Constants/InputFormCreator';
import {validateByType} from '../../Constants/Utils/index';
import {v4 as uuidv4 } from "uuid";
import { getPropertyAPI, getBankListAPI} from "../../BaseCommunication/action";

    const sections = [
        { label: "Landowner Details", icon: <AiOutlineUser size={20} />, createLabel: "Landowner Details" },
        { label: "Documents", icon: <FaFileAlt size={20} />, createLabel: "Documents" }
    ];

    const initialData = {        
        projectName: "",
        mobileNo: "",
        landOwnerName: "",
        age: "",
        occupation: "",
        emailID: "",
        village: "",    
        district: "",
        taluka: "",
        bankName: "",
        bankAddress: "",
        accountNo: "",
        ifscCode: "",
        aadharNo: "",
        panNo: ""
    };

    const initialDocuments = { 
        aadhar: null, 
        photo: null, 
        resAddress: null,
        pan: null,
        lightBill: null
    };

const AddLandOwner = () => {
    const [data, setData] = useState(initialData);
    const [documents, setDocuments] = useState(initialDocuments);
    const [projectList, setProjectList] = useState([]);
    const [errors, setErrors] = useState({});
    const [loErrors, setLOErrors] = useState({});
    const [expandedSection, setExpandedSection] = useState(0);
    const [selectedTab, setSelectedTab] = useState("landOwnerDetails");
    const [bankOptions, setBankOptions] = useState([]);
    const [loadingBanks, setLoadingBanks] = useState(false);
    const [projectSearch, setProjectSearch] = useState("");
        
    useEffect(() => {
        fetchBankNames();
    }, []);

    const fetchBankNames = async () => {
        try {
                setLoadingBanks(true);
                const response = await getBankListAPI(1, 100, "", "");
                const bankData = await response.json();
            
                // API gives bankData array     
                const bankList = Array.isArray(bankData) ? bankData : [];
                setBankOptions(bankList);
                //console.log("Fetched bankList =", bankList);
        } catch (err) {
            console.error("Failed to fetch banks", err);
        } finally {
            setLoadingBanks(false);
        }
    };

    var uniqueId = uuidv4();
    
    // Fetch project names on mount
    const fetchDefaultProjects = async () => {
                try {
                        const response_prop = await getPropertyAPI(1, 50, "", "");
                        const projectData = await response_prop.json();
                    
                        // API gives projectData array     
                        const projectList = Array.isArray(projectData) ? projectData : [];
                        setProjectList(projectList);
                    
                    } catch (error) {
                        console.error("Error fetching projects:", error);
                    }
    };
    
    useEffect(() => {
        fetchDefaultProjects();
    },[]);

    useEffect(() => {
            // Search cleared → reset to default list
            if (!projectSearch || projectSearch.trim().length === 0) {
                fetchDefaultProjects();
                return;
            }
            // Search with less than 2 chars → ignore        
            if (projectSearch.length < 2) return;
    
            const timer = setTimeout(() => {
                const fetchProjectsBySearch = async () => {
                try {
                    const response = await getPropertyAPI(1, 50, projectSearch, "");
                    const projectData = await response.json();
                    setProjectList(Array.isArray(projectData) ? projectData : []);
                } catch (error) {
                    console.error("Error searching projects:", error);
                }
                };
    
                fetchProjectsBySearch();
            }, 400); // 400ms debounce
    
            return () => clearTimeout(timer);
    }, [projectSearch]);

        const projectAssetTypeList =  projectList.map(pn => ({
                                        value: pn.id,
                                        label: pn.name
                                    }));

        const handleToggleSection = (index) => {
            setExpandedSection(index);
    
            if (sections[index].label === "Landowner Details") {
                setSelectedTab("landOwnerDetails");    
            } 
            else if (sections[index].label === "Documents") {
                setSelectedTab("documents");
            }             
        };

    const handleInputChange = (field, value) => {
                //console.log("handleInputChange called with field & value: ", field, value);
                // update data for fields
                setData(prev => ({ ...prev, [field]: value }));
                
                // Field-specific validation
                setErrors(prev => {
                    const newErrors = { ...prev };
                       
                    if (field === "mobileNo") {                    
                        newErrors.mobileNo = validateByType("mobile",value);                    
                    }
    
                    if (field === "landOwnerName") {                    
                        newErrors.landOwnerName = validateByType("name",value);                
                    }

                    console.log("Number(value) =",Number(value));

                    const ageValue = Number(value);

                    if (field === "age" && !value) {
                        newErrors.age = "Age is required";
                    }
                    else if (field === "age" && Number.isNaN(ageValue)) {
                        newErrors.age = "Age must be a number";
                    }
                    else if (ageValue < 18 || ageValue > 100) {
                        newErrors.age = "Please enter a valid age between 18 and 100";
                    }
                    else {
                        newErrors.age = "";
                    }

                    if(field === "village" && value.trim() === "") {
                        newErrors.village = "Village is required";
                    } else {
                        delete newErrors.village;
                    }
                    if(field === "taluka" && value.trim() === "") {
                        newErrors.taluka = "Taluka is required";
                    } else {
                        delete newErrors.taluka;
                    }   
                    if(field === "district" && value.trim() === "") {
                        newErrors.district = "District is required";
                    } else {
                        delete newErrors.district;  
                    }

                    if (field === "aadharNo") {                    
                        newErrors.aadharNo = validateByType("aadhaar",value);                
                    }

                    if (field === "panNo") {                    
                        newErrors.panNo = validateByType("pan",value);                
                    }                    
    
                    return newErrors;
                });
    };

    const validateForm = () => {
            const newErrors = {};

            if (data.projectName === "" || data.projectName === null || data.projectName === undefined) {
                    newErrors.projectName = "Please select project name";
            }else{
                    newErrors.projectName = "";
            }
            
            const mobileNoError = validateByType("mobile", data.mobileNo);
                if (mobileNoError) {
                    newErrors.mobileNo = mobileNoError;
                }else{
                    newErrors.mobileNo = "";
                }

            const landOwnerNameError = validateByType("name", data.landOwnerName);
                    if (landOwnerNameError) {
                        newErrors.landOwnerName = landOwnerNameError;
                    }
                    else {
                        newErrors.landOwnerName = "";
                    }
                    
            const ageValue = Number(data.age);

                    if (!data.age) {
                        newErrors.age = "Age is required";
                    }
                    else if (Number.isNaN(ageValue)) {
                        newErrors.age = "Age must be a number";
                    }
                    else if (ageValue < 18 || ageValue > 100) {
                        newErrors.age = "Please enter a valid age between 18 and 100";
                    }
                    else {
                        newErrors.age = "";
                    }
                        
                    if (data.village === "") {                    
                        newErrors.village = "Village is required";                
                    }
                    else {
                        newErrors.village = "";
                    }
                                
                    if (data.district === "") {                    
                        newErrors.district = "District is required";                
                    }
                    else {
                        newErrors.district = "";
                    }
                    
                    if (data.taluka === "") {                    
                        newErrors.taluka = "Taluka is required";                
                    }
                    else {
                        newErrors.taluka = "";
                    }

                    const aadharNoError = validateByType("aadhaar", data.aadharNo);
                    if (aadharNoError) {
                        newErrors.aadharNo = aadharNoError;
                    }else{
                        newErrors.aadharNo = "";
                    }

                    const panNoError = validateByType("pan", data.panNo);
                    if (panNoError) {
                        newErrors.panNo = panNoError;
                    }else{
                        newErrors.panNo = "";
                    }

            // Update state ONCE
            setErrors(newErrors);
    
            // Decide result synchronously
            if (Object.values(newErrors).some(Boolean)) {
                toast.error("Please fill all required fields!");
                return false;
            }
    
            return true;
    };

    const validateDocuments = () => {

        const newLOErrors = {};

        if (!documents.aadhar) {
            newLOErrors.aadhar = "Aadhaar document is required";
        } else {
            newLOErrors.aadhar = "";
        }

        if (!documents.pan) {
            newLOErrors.pan = "PAN document is required";
        } else {
            newLOErrors.pan = "";
        }

        if (!documents.photo) {
            newLOErrors.photo = "Photo is required";
        } else {
            newLOErrors.photo = "";
        }
        // Update state ONCE
        setLOErrors(newLOErrors);
        
    // Decide result synchronously
        if (Object.values(newLOErrors).some(Boolean)) {
            toast.error("Please fill all required fields!");
            return false;
        }

        return true;        
    };
    console.log("loErrors =",loErrors);
    // Handler for documents change
    const handleDocChange = (e, fieldName) => {
        const file = e.target.files[0]; // single file
        if (!file) return;

        setDocuments(prev => ({
            ...prev,
            [fieldName]: file
        }));
    };

    const handleSelectChange = (field, value, requiredField, label) => {
        console.log("field & value in handleSelect =", field, value);
        // ❗ Validate first
        if (requiredField && (value === "" || value === null || value === undefined)) {
            setErrors(prev => ({
                ...prev,
                [`${field}`]: `Please select ${label}`
            }));

            setData(prev => ({
                ...prev,
                [field]: ""
            }));
            return;
        }

        // ✅ Set value
        setData(prev => ({
            ...prev,
            [field]: value
        }));

        // ✅ Clear error
        setErrors(prev => ({
            ...prev,
            [`${field}`]: ""
        }));
        
    };
console.log("errors =",errors);
    const resetForm = () => {
        setData(initialData);
        setDocuments(initialDocuments);
        setErrors({});
        setLOErrors({});
    };

    // --- Section navigation helpers (Prev / Next) ---
    const totalSections = sections.length;
    const goToSection = (index) => {
        if (index < 0 || index >= totalSections) return;
        handleToggleSection(index);
    };

    const goToNextSection = () => {
        // validate before moving to next
        switch(expandedSection){
            case 0:
                if (!validateForm()) return; 
                else goToSection(expandedSection + 1);
                return;

            case 1: // Documents
                if (!validateDocuments()) return; 
                    else handleSubmit();
                    return;

            default:
                return;
        }           
    };
    
    const goToPrevSection = () => {
        goToSection(expandedSection - 1);
    };

    const handleSubmit = async () => {
        //API call
        alert("form submitted")
    };

    const bankAssetTypeList = bankOptions ? bankOptions.map(bank => ({ value: bank.id, label: bank.bankName })) : [];

    //Form field definitions
    const landOwnerDetailsForm = {
        input: [
                {   name: "projectName", 
                    label: "Project Name", 
                    type: "selectbox",
                    class: "half-width",
                    selectedOptionList: projectAssetTypeList,                    
                    onChange: (selectedOption) => handleSelectChange("projectName", selectedOption ? selectedOption.value : null, true, "project name"), 
                    onInputChange: (searchText) => {
                        setProjectSearch(searchText);
                    },
                    value: data.projectName,                    
                    errorMsg: errors.projectName, 
                    required: "*",
                },
                {   name: "mobileNo", 
                    label: "Mobile No", 
                    type: "input",
                    value: data.mobileNo,
                    onChange: (e) => handleInputChange("mobileNo", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.mobileNo, 
                    required: "*",
                },
                {   name: "landOwnerName", 
                    label: "Land Owner Name", 
                    type: "input",
                    value: data.landOwnerName,
                    onChange: (e) => handleInputChange("landOwnerName", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.landOwnerName, 
                    required: "*",
                },
                {   name: "age", 
                    label: "Age", 
                    type: "input",
                    value: data.age,
                    onChange: (e) => handleInputChange("age", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.age, 
                    required: "*",
                },
                {   name: "occupation", 
                    label: "Occupation", 
                    type: "input",
                    value: data.occupation,
                    onChange: (e) => handleInputChange("occupation", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.occupation
                },
                {   name: "emailID", 
                    label: "Email ID", 
                    type: "input",
                    value: data.emailID,
                    onChange: (e) => handleInputChange("emailID", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.emailID
                },                
                {   name: "district", 
                    label: "District", 
                    type: "input",
                    value: data.district,
                    onChange: (e) => handleInputChange("district", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.district, 
                    required: "*",
                },
                
                {   name: "taluka", 
                    label: "Taluka", 
                    type: "input",
                    value: data.taluka,
                    onChange: (e) => handleInputChange("taluka", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.taluka,
                    required: "*"
                },                
                {   name: "village", 
                    label: "Village", 
                    type: "input",
                    value: data.village,
                    onChange: (e) => handleInputChange("village", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.village, 
                    required: "*",
                },                
                {   name: "bankName", 
                    label: "Bank Name", 
                    type: "selectbox",
                    selectedOptionList: bankOptions,                    
                    onChange: (selectedOption) => handleSelectChange("bankName", selectedOption ? selectedOption.value : null, true, "bank name"),                     
                    class: "half-width",
                    value: data.bankName,
                    errorMsg: errors.bankName
                },
                {   name: "bankAddress", 
                    label: "Bank Address", 
                    type: "input",
                    value: data.bankAddress,
                    onChange: (e) => handleInputChange("bankAddress", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.bankAddress
                },                
                {   name: "accountNo", 
                    label: "Account No", 
                    type: "input",
                    value: data.accountNo,
                    onChange: (e) => handleInputChange("accountNo", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.accountNo
                },                
                {   name: "ifscCode", 
                    label: "IFSC Code", 
                    type: "input",
                    value: data.ifscCode,
                    onChange: (e) => handleInputChange("ifscCode", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.ifscCode
                },
                {   name: "aadharNo", 
                    label: "Adhaar No", 
                    type: "input",
                    value: data.aadharNo,
                    onChange: (e) => handleInputChange("aadharNo", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.aadharNo,
                    required: "*"
                },                
                {   name: "panNo", 
                    label: "PAN", 
                    type: "input",
                    value: data.panNo,
                    onChange: (e) => handleInputChange("panNo", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.panNo,
                    required: "*"
                } 
            ],
        button: [
            {
                type: "secondary",
                label: "Previous",
                onClick: goToPrevSection,
                disabled: expandedSection === 0
            },
            { 
                type: "secondary", 
                label: "Next", 
                onClick: goToNextSection, 
                disabled: expandedSection === sections.length - 1 
            }
        ]
    };

    const documentsForm = {
        input: [
                {   name: "aadhar", 
                    label: "Aadhar Card", 
                    type: "file",
                    fileName: documents.aadhar,
                    fileChange: (e) => handleDocChange(e,'aadhar'),
                    class: "half-width",                    
                    errorMsg: loErrors.aadhar,
                    required: "*"
                },
                {   name: "pan", 
                    label: "PAN Card", 
                    type: "file",
                    fileName: documents.pan,
                    fileChange: (e) => handleDocChange(e,'pan'),
                    class: "half-width",
                    errorMsg: loErrors.pan,
                    required: "*"
                },
                {   name: "lightBill", 
                    label: "Light Bill", 
                    type: "file",
                    fileName: documents.lightBill,
                    fileChange: (e) => handleDocChange(e,'lightBill'),
                    class: "half-width"
                },
                {   name: "photo", 
                    label: "Photo", 
                    type: "file",
                    fileName: documents.photo,
                    fileChange: (e) => handleDocChange(e,'photo'),
                    class: "half-width",
                    errorMsg: loErrors.photo,
                    required: "*"
                },
                {   name: "resAddress", 
                    label: "Residential Address", 
                    type: "file",
                    fileName: documents.resAddress,
                    fileChange: (e) => handleDocChange(e,'resAddress'),
                    class: "half-width"
                }    
        ],
        button: [
            {
                type: "secondary",
                label: "Previous",
                onClick: goToPrevSection,       
                disabled: expandedSection === 0         
            },
            {
                type: "secondary", 
                label: "Submit", 
                onClick: goToNextSection
            }
        ]
    };

    const formsByTab = {
        landOwnerDetails: landOwnerDetailsForm,
        documents: documentsForm
    };

    return (
        <div className="container my-2" style={{ padding: "20px" }}>
                <h6 style={{ fontSize: "16px", marginBottom: "15px" }}>
                    Add Landowner Details
                </h6>
                <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-3" style={{ justifyContent: "space-between", width: "100%" }}>
                    <div className="d-flex flex-wrap">
               
                        {sections.map((section, index) => (
                            <div
                                key={index}
                                style={{
                                    display: "flex",
                                    alignItems: "center",
                                    backgroundColor: Constants.primaryColor,
                                    padding: "8px",
                                    borderRadius: "20px",
                                    margin: "5px",
                                    cursor: "pointer",
                                    transition: "width 0.3s ease, background 0.3s ease",
                                    width: "200px",
                                    minWidth: "50px",
                                    overflow: "hidden",
                                    whiteSpace: "nowrap",
                                    fontSize: "14px",
                                    justifyContent: "center",
                                    textTransform: "none",
                                    position: "relative",
                                    background: Constants.primaryColor,
                                    boxShadow:
                                        "inset 2px 2px 2px 0px rgba(255,255,255,.5), 7px 7px 20px 0px rgba(0,0,0,.1), 4px 4px 5px 0px rgba(0,0,0,.1)",
                                }}
                                onClick={() => handleToggleSection(index)}
                            >
                                {React.cloneElement(section.icon, {
                                    style: {
                                        marginRight: expandedSection === index ? "8px" : "0",
                                        fontSize: "20px",
                                        color: "#fff",
                                        transition: "font-size 0.3s ease",
                                    },
                                })}
    
                                {expandedSection === index ? (
                                    <span
                                        className="p-1 fw-bold"
                                        style={{
                                            color: "white",
                                            marginLeft: "5px",
                                            fontSize: "14px",
                                        }}
                                    >
                                        {section.label}
                                    </span>
                                ) : null}
                            </div>
                        ))}  
                    </div>
                </div> 

                {/* Render form section based on selected tab */} 
            <div className="content-container mt-3">
                <div className="mt-3">
                    <InputFormCreator key={selectedTab} form={formsByTab[selectedTab]} onSubmit={handleSubmit} />
                </div>
            </div>
        </div>
    );
};

export default AddLandOwner;
import React, { useState } from 'react';
import { FaUserFriends , FaFileAlt, FaBuilding  } from "react-icons/fa";
import { toast } from 'react-toastify';
import Constants from '../../Constants';
import InputFormCreator from '../../Constants/InputFormCreator';
import {validateByType} from '../../Constants/Utils/index';
import {v4 as uuidv4 } from "uuid";

    const sections = [
        { label: "Firm Details", icon: <FaBuilding  size={20} />, createLabel: "Firm Details" },
        { label: "Partner Details", icon: <FaUserFriends  size={20} />, createLabel: "Partner Details" },
        { label: "Documents", icon: <FaFileAlt size={20} />, createLabel: "Documents" }       
    ];

    const initialFirmData = {        
        firmName: "",
        firmAddress: "",
        firmPAN: "",
        firmGSTNo: ""
    };

    const initialFirmDocuments = { 
        panCard: null, 
        gst: null, 
        lightBill: null
    };

    const initialPartnerData = [{
        id: uuidv4(),
        name: "",
        age: "",
        occupation: "",
        mobileNo: "",
        emailID: "",
        address: "",
        PAN: "",
        aadharNo: ""
    }];

    const initialPartnerDocuments = [{
        id: uuidv4(),
        resAddress: null, 
        panCard: null, 
        aadharCard: null, 
        photo: null, 
        lightBill: null 
    }];

const AddFirm = () => {
    const [firmData, setFirmData] = useState(initialFirmData);
    const [partnerData, setPartnerData] = useState(initialPartnerData);

    //  State variables for documents of firm        
    const [firmDocuments, setFirmDocuments] = useState(initialFirmDocuments);
    
    //  State variables for documents of partner        
    const [partnerDocuments, setPartnerDocuments] = useState(initialPartnerDocuments);
    
    //error states for firm
    const [errors, setErrors] = useState({});
    const [partnerErrors, setPartnerErrors] = useState([]);
    const [activePaIndex, setActivePaIndex] = useState(0);
    const [expandedSection, setExpandedSection] = useState(0);
    const [selectedTab, setSelectedTab] = useState("firmDetails");

    const handleToggleSection = (index) => {
        
        // console.log("Clicked Section Index:", index);
        // console.log("Selected Tab Before Update:", selectedTab);
        setExpandedSection(index);

        if (sections[index].label === "Firm Details") {
            setSelectedTab("firmDetails");

        } else if (sections[index].label === "Partner Details") {
            setSelectedTab("partnerDetails");
        } 
        else if(sections[index].label === "Documents") {
            setSelectedTab("documents");
        }
    };

    const createPartnerData = () => ({
        id: uuidv4(),
        name: "",
        age: "",
        occupation: "",
        mobileNo: "",
        emailID: "",
        address: "",
        PAN: "",
        aadharNo: ""
    });
    
    const createPartnerDocs = () => ({ 
        id: uuidv4(),
        resAddress: null, 
        panCard: null, 
        aadharCard: null, 
        photo: null, 
        lightBill: null 
    });       

    const handleAddPartner = () => {
        setPartnerData(prev => [
                ...prev,
                createPartnerData()
        ]);

        setPartnerDocuments(prev => [
                ...prev,
                createPartnerDocs()
        ]);
        
        setActivePaIndex(partnerData.length);
        setExpandedSection(1); // index of partner section for rendering UI of add new partner      
    };

    // Helper: safely trim any value
    const safeTrim = (value) => {
        if (value === null || value === undefined) return "";
        return String(value).trim();
    };
    
    const handleInputChange = (field, value) => {
            //console.log("handleInputChange called with field & value: ", field, value);
            // update data for fields
            setFirmData(prev => ({ ...prev, [field]: value }));
            
            // Field-specific validation
            setErrors(prev => {
                const newErrors = { ...prev };

                if (field === "firmName") {
                    newErrors.firmName = validateByType("name",value);
                }

                if (field === "firmPAN") {                    
                        newErrors.firmPAN = validateByType("pan",value);                    
                }

                if (field === "firmGSTNo") {                    
                        newErrors.firmGSTNo = validateByType("gst",value);                
                }

                return newErrors;
            });
    };

    const validateForm = () => {
        const newErrors = {};

        // Firm name (required)
        const nameError = validateByType("name", firmData.firmName);
            if (nameError) {
                newErrors.firmName = nameError;
            }

        const panError = validateByType("pan", firmData.firmPAN);
            if (panError) {
                newErrors.firmPAN = panError;
            }
        
        const gstError = validateByType("gst", firmData.firmGSTNo);
            if (gstError) {
                newErrors.firmGSTNo = gstError;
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

    const validatePartnerDetails = () => {
        let isValid = true;

        const errors = partnerData.map((partner) => {
            const err = {};

            // Required validations
            err.mobileNo    = validateByType("mobile", partner.mobileNo);
            err.PAN         = validateByType("pan", partner.PAN);
            err.aadharNo    = validateByType("aadhaar", partner.aadharNo);

            //optional validations
            err.name = partner.name
                            ? validateByType("name", partner.name)
                            : "";

            err.emailID = partner.emailID
                            ? validateByType("email", partner.emailID)
                            : "";
            
            if(partner.age !== "" && (partner.age < 18 || partner.age > 100))
                err.age = "Age must be between 18 and 100.";

            // If any error exists → invalid
            
            if (Object.values(err).some(Boolean)) {
                isValid = false;
            }

            return err;
        });

        setPartnerErrors(errors);

        if (!isValid) {
            toast.error("Please fill all partner details correctly!");
        }

        return isValid;
    };

    const resetForm = () => {
        setFirmData(initialFirmData);

        setFirmDocuments(initialFirmDocuments);

        setPartnerData(initialPartnerData);

        setPartnerDocuments(initialPartnerDocuments);
      
        setErrors({});
        setPartnerErrors([]);
    };

    const handleSubmit = async () => {
        //API call
        alert("form submitted")
                
    };

    // Handler for firm documents change
    const handleFirmDocChange = (e, fieldName) => {
        const file = e.target.files[0]; // single file
        if (!file) return;

        setFirmDocuments(prev => ({
            ...prev,
            [fieldName]: file
        }));
    };

    // Handler for partner documents change
    const handlePartnerDocChange = (index, documentType, file) => {
        let i = index;
        
        //console.log("index, documentType, files, partner length in handlePartnerDocChange = ",index, documentType, file, partnerDocuments.length);

        setPartnerDocuments(prev => {
            const updated = [...prev];

            // Ensure object exists for this index
            if (!updated[i]) {
                updated[i] = createPartnerDocs();
            }

            updated[i] = {
            ...updated[i],
            [documentType]: file
            };

            return updated;
        });
    };
    //console.log("firm files =",firmDocuments);
    //console.log("partner files =",partnerDocuments);

    const handleRemovePartner = (index) => {
        if (partnerData.length > 1) {
            setPartnerData(prev => {
                const next = prev.filter((_, i) => i !== index);
                // adjust active index
                setActivePaIndex(a => Math.max(0, Math.min(a, next.length - 1)));
                return next;
            });
            setPartnerDocuments(prev => prev.filter((_, i) => i !== index));
        }
    };
    //console.log("partnerErrors before update:", partnerErrors);

    const handlePartnerChange = (index, field, value) => {
        // console.log("index =, field =, value =",index, field, value);

        setPartnerData(prev => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };
            return next;
        });

        setPartnerErrors(prev => {
            const next = Array.isArray(prev) ? [...prev] : [];
            if (!next[index]) next[index] = {};

            switch (field) {
            case "partnerName":
                next[index].partnerName = value
                ? validateByType("name", value)
                : "";
                break;

            case "mobileNo":
                next[index].mobileNo = value
                ? validateByType("mobile", value)
                : "";
                break;

            case "PAN":
                next[index].PAN = value
                ? validateByType("pan", value)
                : "";
                break;

            case "aadharNo":
                next[index].aadharNo = value
                ? validateByType("aadhaar", value)
                : "";
                break;

            case "emailId":
                next[index].emailId = value
                ? validateByType("email", value)
                : "";
                break;

            case "age":
                next[index].age =
                value && (value < 18 || value > 100)
                    ? "Age must be between 18 and 100."
                    : "";
                break;

            default:
                break;
            }

            return next;
        });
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

            case 1: // Partner Details
                if (!validatePartnerDetails()) return; 
                    else handleSubmit();
                    return;

            default:
                return;
        }           
    };
    
    const goToPrevSection = () => {
        goToSection(expandedSection - 1);
    };

    //Form field definitions
    const firmDetailsForm = {
        input: [
                {   name: "firmName", 
                    label: "Name", 
                    type: "input",
                    value: firmData.firmName,
                    onChange: (e) => handleInputChange("firmName", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.firmName, 
                    required: "*",
                },
                {   name: "firmAddress", 
                    label: "Address", 
                    type: "input",
                    value: firmData.firmAddress,
                    onChange: (e) => handleInputChange("firmAddress", e.target.value),
                    class: "half-width" 
                },
                {   name: "firmPAN", 
                    label: "PAN", 
                    type: "input",
                    value: firmData.firmPAN,
                    onChange: (e) => handleInputChange("firmPAN", e.target.value),                    
                    max: 10,
                    class: "half-width",
                    errorMsg: errors.firmPAN,
                    required: "*"
                },
                {   name: "firmGSTNo", 
                    label: "GST No", 
                    type: "input",
                    value: firmData.firmGSTNo,
                    onChange: (e) => handleInputChange("firmGSTNo", e.target.value),                    
                    max: 15,
                    class: "half-width",
                    errorMsg: errors.firmGSTNo,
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

    // Build a form descriptor for a specific partner (by index)
    const buildPartnerDetailsForm = (p, idx) => ({
        input: [
            {
                name: "name",
                label: "Name",
                type: "input",
                value: p?.name || "",
                onChange: (e) => handlePartnerChange(idx, "name", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: partnerErrors?.[idx]?.name || "",
            },
            {
                name: "age",
                label: "Age",
                type: "number",
                value: p?.age || "",
                onChange: (e) => handlePartnerChange(idx, "age", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: partnerErrors?.[idx]?.age || "",
            },
            {
                name: "occupation",
                label: "Occupation",
                type: "input",
                value: p?.occupation || "",
                onChange: (e) => handlePartnerChange(idx, "occupation", e.target ? e.target.value : e),
                class: "half-width"
            },
            {
                name: "mobileNo",
                label: "Mobile No",
                type: "input",
                value: p?.mobileNo || "",
                onChange: (e) => handlePartnerChange(idx, "mobileNo", e.target ? e.target.value : e),
                class: "half-width",
                max: 10,
                errorMsg: partnerErrors?.[idx]?.mobileNo,
                required: "*"
            },
            {
                name: "emailID",
                label: "Email ID",
                type: "input",
                value: p?.emailID || "",
                onChange: (e) => handlePartnerChange(idx, "emailID", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: partnerErrors?.[idx]?.emailID || "",
            },
            {
                name: "address",
                label: "Address",
                type: "input",
                value: p?.address || "",
                onChange: (e) => handlePartnerChange(idx, "address", e.target ? e.target.value : e),
                class: "half-width"
            },
            {
                name: "PAN",
                label: "PAN",
                type: "input",
                value: p?.PAN || "",
                onChange: (e) => handlePartnerChange(idx, "PAN", e.target ? e.target.value : e),
                class: "half-width",
                max: 10,
                errorMsg: partnerErrors?.[idx]?.PAN,
                required: "*"
            },
            {
                name: "aadharNo",
                label: "Aadhar No",
                type: "input",
                value: p?.aadharNo || "",
                onChange: (e) => handlePartnerChange(idx, "aadharNo", e.target ? e.target.value : e),
                class: "half-width",
                max: 12,
                errorMsg: partnerErrors?.[idx]?.aadharNo,
                required: "*"
            }
        ]        
    });
    
    const documentsForm = {
        input: [
                {   name: "panCard", 
                    label: "PAN", 
                    type: "file",
                    fileName: firmDocuments.panCard,
                    fileChange: (e) => handleFirmDocChange(e,'panCard'),
                    class: "half-width"
                },
                {   name: "gst", 
                    label: "GST", 
                    type: "file",
                    fileName: firmDocuments.gst,
                    fileChange: (e) => handleFirmDocChange(e,'gst'),
                    class: "half-width"
                },
                {   name: "lightBill", 
                    label: "Light Bill", 
                    type: "file",
                    fileName: firmDocuments.lightBill,
                    fileChange: (e) => handleFirmDocChange(e,'lightBill'),
                    class: "half-width"
                }
        ]        
    };

    const buildPartnerDocumentsForm = (p, idx) => ({
        input: [
            {
                name: "resAddress",
                label: "Residential Address",
                type: "file",
                fileName: partnerDocuments[idx]?.resAddress || null,
                fileChange: (e) => handlePartnerDocChange(idx, 'resAddress', e.target.files[0]),
                class: "half-width"
            },
            {
                name: "panCard",
                label: "PAN Card",
                type: "file",
                fileName: partnerDocuments[idx]?.panCard || null,
                fileChange: (e) => handlePartnerDocChange(idx,'panCard',e.target.files[0]),
                class: "half-width"
            },
            {
                name: "aadharCard",
                label: "Aadhar Card",
                type: "file",
                fileName: partnerDocuments[idx]?.aadharCard || null,
                fileChange: (e) => handlePartnerDocChange(idx,'aadharCard',e.target.files[0]),
                class: "half-width"
            },
            {
                name: "photo",
                label: "Photo",
                type: "file",
                fileName: partnerDocuments[idx]?.photo || null,
                fileChange: (e) => handlePartnerDocChange(idx,'photo',e.target.files[0]),
                class: "half-width"
            },
            {
                name: "lightBill",
                label: "Light Bill",
                type: "file",
                fileName: partnerDocuments[idx]?.lightBill || null,
                fileChange: (e) => handlePartnerDocChange(idx,'lightBill',e.target.files[0]),
                class: "half-width"
            }
        ]        
    });

    const formsByTab = {
        firmDetails: firmDetailsForm
    };

    return (       
            <div className="container my-2" style={{ padding: "20px" }}>
                <h6 style={{ fontSize: "16px", marginBottom: "15px" }}>
                    Add New Firm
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
                                    width: "170px",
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
                {expandedSection === 1 ? (
                    // Show partner details form
                    <div>
                        {partnerData.map((pa, index) => (
                        <React.Fragment key={pa.id}>
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <strong>{`Partner ${index+1} of ${partnerData.length}`}</strong>
                                {/* Remove button only for non-first partner */}
                                    {index !== 0 && (
                                        <button type="button" className="app-button app-primary" onClick={() => handleRemovePartner(index)}>
                                            Remove
                                        </button>
                                    )}
                            </div>

                            {/* Partner Details Form */}
                            <InputFormCreator
                                paIndex={index} 
                                form={buildPartnerDetailsForm(pa, index)}
                                onSubmit={handleSubmit}
                            />
                        </React.Fragment>
                        ))}
    
                            {/* PREVIOUS, NEXT AND ADD ANOTHER PARTNER BUTTONS — ONLY ON FIRST PARTNER */}
                                    
                                    <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                                        <button
                                        type="button"
                                        className="app-button app-secondary"
                                        onClick={goToPrevSection}
                                        >
                                        Previous
                                        </button>
    
                                        <button
                                        type="button"
                                        className="app-button app-secondary"
                                        onClick={goToNextSection}
                                        >
                                        Save
                                        </button>
    
                                        <button
                                        type="button"
                                        className="app-button app-primary"
                                        onClick={handleAddPartner}
                                        >
                                        + Add Another Partner
                                        </button>
                                    </div>
                                    
                    </div>                    
                    ) : (
                        <InputFormCreator key={selectedTab} form={formsByTab[selectedTab]} onSubmit={handleSubmit} />
                )}                    
                </div>                
            </div>

            {/* Render documents section based on selected tab */} 
            <div className="content-container mt-3">
                <div className="mt-3">
                {expandedSection === 2 ? (
                    // Show firm documents form
                    <div>     
                                         
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <strong>{`Documents of Firm: ${firmData.firmName}`}</strong>                                
                            </div>

                            {/* Firm Documents Form */}
                            <InputFormCreator
                                form={documentsForm}
                                onSubmit={handleSubmit}
                            />                       
                
                        {/* Show partner documents form */}
                        {partnerDocuments.map((pa, index) => (
                            <React.Fragment key={pa.id}>
                                {/* Header */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <strong>
                                        Documents of
                                        {partnerData[index].name ? ' Partner: ' + partnerData[index].name : ` Partner: ${index + 1}`}
                                    </strong>                              
                                </div>

                                {/* Partner Details Form */}
                                <InputFormCreator
                                    paIndex={index} 
                                    form={buildPartnerDocumentsForm(pa, index)}
                                    onSubmit={handleSubmit}
                                />
                            </React.Fragment>
                        ))}
    
                                    <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                                        <button
                                        type="button"
                                        className="app-button app-secondary"
                                        onClick={goToPrevSection}
                                        >
                                        Previous
                                        </button>
    
                                        <button
                                        type="button"
                                        className="app-button app-secondary"
                                        onClick={handleSubmit}
                                        >
                                        Submit
                                        </button>
                                    </div>                                    
                    </div>                    
                    ) : (<></>)
                }                    
                </div>                
            </div>
            </div>            
        );    
}

export default AddFirm;
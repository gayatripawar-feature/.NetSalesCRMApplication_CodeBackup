import React, { useState } from 'react';
import { FaLayerGroup , FaBuilding  } from "react-icons/fa";
import { toast } from 'react-toastify';
import Constants from '../../Constants';
import InputFormCreator from '../../Constants/InputFormCreator';
import {validateByType} from '../../Constants/Utils/index';
import {v4 as uuidv4 } from "uuid";
import {firmAssetTypeList} from '../../Constants';

    const sections = [
        { label: "Project Details", icon: <FaBuilding  size={20} />, createLabel: "Project Details" },
        { label: "Phase Details", icon: <FaLayerGroup   size={20} />, createLabel: "Phase Details" }
    ];

    const initialProjectData = {        
        firmName: "",
        projectName: "",
        projectAddress: "",
        oldSurveyNumber: "",
        newSurveyNumber: "",
        village: "",
        taluka: "",
        district: "",
        sanctionAuthority: "",
        east: "",
        west: "",
        north: "",
        south: "",
        latitude: "",
        longitude: "",
        landmark: ""
    };

    const initialPhaseData = [{
        id: uuidv4(),
        phaseNo: "",
        wingNo: "",
        mahareraNo: ""
    }];

const AddProject = () => {
    const [projectData, setProjectData] = useState(initialProjectData);
    const [phaseData, setPhaseData] = useState(initialPhaseData);

    //error states for project
    const [errors, setErrors] = useState({});
    const [phaseErrors, setPhaseErrors] = useState([]);

    const [activePhaseIndex, setActivePhaseIndex] = useState(0);
    const [expandedSection, setExpandedSection] = useState(0);
    const [selectedTab, setSelectedTab] = useState("projectDetails");
    
    const handleToggleSection = (index) => {            
        setExpandedSection(index);
    
            if (sections[index].label === "Project Details") {
                setSelectedTab("projectDetails");    
            } 
            else if (sections[index].label === "Phase Details") {
                setSelectedTab("phaseDetails");
            }            
    };

    const createPhaseData = () => ({
        id: uuidv4(),
        phaseNo: "",
        wingNo: "",
        mahareraNo: ""
    });

    const handleAddPhase = () => {
        setPhaseData(prev => [
                ...prev,
                createPhaseData()
        ]);
        
        setActivePhaseIndex(phaseData.length);
        setExpandedSection(1); // index of phase section for rendering UI of add new phase      
    };
    
    const handleInputChange = (field, value) => {
        setProjectData(prev => ({ ...prev, [field]: value }));

        setErrors(prev => {
                    const newErrors = { ...prev };
                    
                    if (field === "firmName") {
                        newErrors.firmName = validateByType("name",value) || "";
                    }
    
                    if (field === "projectName") {                    
                            newErrors.projectName = validateByType("projectName",value) || "";                    
                    }
    
                    if (field === "projectAddress") {                    
                        newErrors.projectAddress = value.trim() === "" ? "Project address is required" : "";                
                    }
                    
                    if (field === "oldSurveyNumber" || field === "newSurveyNumber") {
                        if (value) {
                            newErrors.oldSurveyNumber = "";
                            newErrors.newSurveyNumber = "";
                        }                        
                    }

                    if (field === "village") {                    
                        newErrors.village = value.trim() === "" ? "Village is required" : "";               
                    }
                    
                    if (field === "taluka") {                    
                        newErrors.taluka = value.trim() === "" ? "Taluka is required" : "";                
                    }
                    
                    if (field === "district") {                    
                        newErrors.district = value.trim() === "" ? "District is required" : "";                
                    }
    
                    return newErrors;
        });
    }

    //console.log("project data =", projectData);
    const handleSelectChange = (field, value, requiredField, label) => {
        //console.log("field & value in handleSelect =", field, value);
        // ❗ Validate first
        if (requiredField && (value === "" || value === null || value === undefined)) {
            setErrors(prev => ({
                ...prev,
                [`${field}`]: `Please select ${label}`
            }));

            setProjectData(prev => ({
                ...prev,
                [field]: ""
            }));
            return;
        }

        // ✅ Set value
        setProjectData(prev => ({
            ...prev,
            [field]: value
        }));

        // ✅ Clear error
        setErrors(prev => ({
            ...prev,
            [`${field}`]: ""
        }));
        
    };
    
    const validateForm = () => {
        const newErrors = {};

        // Either Old OR New Survey mandatory
        if (!projectData.oldSurveyNumber && !projectData.newSurveyNumber) {
            newErrors.oldSurveyNumber = "Enter Old or New Survey Number";
            newErrors.newSurveyNumber = "Enter Old or New Survey Number";
        }

        // Other validations...
        if (!projectData.firmName) {
            newErrors.firmName = "Please select firm name";
        }

        if (!projectData.projectName) {
            newErrors.projectName = "Project name is required";
        }

        if (!projectData.projectAddress) {
            newErrors.projectAddress = "Project address is required";
        }

        if (!projectData.village) {
            newErrors.village = "Village is required";
        }

        if (!projectData.taluka) {
            newErrors.taluka = "Taluka is required";
        }

        if (!projectData.district) {
            newErrors.district = "District is required";
        }

        setErrors(newErrors);

        if (Object.values(newErrors).some(Boolean)) {
            toast.error("Please fill required fields");
            return false;
        }

        return true;
    }

    const validatePhaseDetails = () => {
        let isValid = true;
        const errors = phaseData.map((phase) => {
            const err = {};
            err.phaseNo = validateByType("phaseNo", phase.phaseNo);
            err.wingNo = validateByType("wingNo", phase.wingNo);

             // If any error exists → invalid
                        
                        if (Object.values(err).some(Boolean)) {
                            isValid = false;
                        }
            
                        return err;
                    });
            
                    setPhaseErrors(errors);
            
                    if (!isValid) {
                        toast.error("Please fill all phase details correctly!");
                    }
            
                    return isValid;
    };

    const resetForm = () => {
        setProjectData(initialProjectData);
       
        setPhaseData(initialPhaseData);

        setErrors({});

        setPhaseErrors([]);
    };

    const handleSubmit = async () => {
        //API call
        alert("form submitted")                
    };

    const handleRemovePhase = (index) => {
        if (phaseData.length > 1) {
            setPhaseData(prev => {
                const next = prev.filter((_, i) => i !== index);
                // adjust active index
                setActivePhaseIndex(a => Math.max(0, Math.min(a, next.length - 1)));
                return next;
            });
        }
    };

    const handlePhaseChange = (index, field, value) => {
            //console.log("index =, field =, value =",index, field, value);
    
            setPhaseData(prev => {
                const next = [...prev];
                next[index] = { ...next[index], [field]: value };
                return next;
            });
    
        setPhaseErrors(prev => {
                const next = Array.isArray(prev) ? [...prev] : [];
                if (!next[index]) next[index] = {};
    
                switch (field) {
                case "phaseNo":
                    next[index].phaseNo = value
                    ? validateByType("phaseNo", value)
                    : "";
                    break;
    
                case "wingNo":
                    next[index].wingNo = value
                    ? validateByType("wingNo", value)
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
                if (!validatePhaseDetails()) return; 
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
    const projectDetailsForm = {
        input: [
                {   name: "firmName", 
                    label: "Firm Name", 
                    type: "selectbox",
                    class: "half-width",
                    selectedOptionList: firmAssetTypeList,                    
                    onChange: (selectedOption) => handleSelectChange("firmName", selectedOption ? selectedOption.value : null, true, "firmName"), 
                    errorMsg: errors.firmName, 
                    value: projectData.firmName || null,
                    required: "*" 
                },
                {   name: "projectName", 
                    label: "Project Name", 
                    type: "input",
                    value: projectData.projectName,
                    onChange: (e) => handleInputChange("projectName", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.projectName, 
                    required: "*",
                },
                {   name: "projectAddress", 
                    label: "Project Address", 
                    type: "input",
                    value: projectData.projectAddress,
                    onChange: (e) => handleInputChange("projectAddress", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.projectAddress, 
                    required: "*",
                },
                {   name: "oldSurveyNumber", 
                    label: "Old Survey Number", 
                    type: "input",
                    value: projectData.oldSurveyNumber,
                    onChange: (e) => handleInputChange("oldSurveyNumber", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.oldSurveyNumber
                },
                {   name: "newSurveyNumber", 
                    label: "New Survey Number", 
                    type: "input",
                    value: projectData.newSurveyNumber,
                    onChange: (e) => handleInputChange("newSurveyNumber", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.newSurveyNumber
                },
                {   name: "village", 
                    label: "Village", 
                    type: "input",
                    value: projectData.village,
                    onChange: (e) => handleInputChange("village", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.village, 
                    required: "*",
                },
                {   name: "taluka", 
                    label: "Taluka", 
                    type: "input",
                    value: projectData.taluka,
                    onChange: (e) => handleInputChange("taluka", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.taluka, 
                    required: "*",
                },
                {   name: "district", 
                    label: "District", 
                    type: "input",
                    value: projectData.district,
                    onChange: (e) => handleInputChange("district", e.target.value),                    
                    class: "half-width",
                    errorMsg: errors.district, 
                    required: "*",
                },
                {   name: "sanctionAuthority", 
                    label: "Sanction Authority", 
                    type: "input",
                    value: projectData.sanctionAuthority,
                    onChange: (e) => handleInputChange("sanctionAuthority", e.target.value),                    
                    class: "half-width"
                },
                {   name: "east", 
                    label: "East", 
                    type: "input",
                    value: projectData.east,
                    onChange: (e) => handleInputChange("east", e.target.value),                    
                    class: "half-width"
                },
                {   name: "west", 
                    label: "West", 
                    type: "input",
                    value: projectData.west,
                    onChange: (e) => handleInputChange("west", e.target.value),                    
                    class: "half-width"
                },
                {   name: "north", 
                    label: "North", 
                    type: "input",
                    value: projectData.north,
                    onChange: (e) => handleInputChange("north", e.target.value),                    
                    class: "half-width"
                },
                {   name: "south", 
                    label: "South", 
                    type: "input",
                    value: projectData.south,
                    onChange: (e) => handleInputChange("south", e.target.value),                    
                    class: "half-width"
                },
                {   name: "latitude", 
                    label: "Latitude", 
                    type: "input",
                    value: projectData.latitude,
                    onChange: (e) => handleInputChange("latitude", e.target.value),                    
                    class: "half-width"
                },
                {   name: "longitude", 
                    label: "Longitude", 
                    type: "input",
                    value: projectData.longitude,
                    onChange: (e) => handleInputChange("longitude", e.target.value),                    
                    class: "half-width"
                },
                {   name: "landmark", 
                    label: "Landmark", 
                    type: "input",
                    value: projectData.landmark,
                    onChange: (e) => handleInputChange("landmark", e.target.value),                    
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
                label: "Next", 
                onClick: goToNextSection, 
                disabled: expandedSection === sections.length - 1 
            }
        ]
    };

    // Build a form descriptor for a specific phase (by index)
    const buildPhaseDetailsForm = (p, idx) => ({
        input: [
            {
                name: "phaseNo",
                label: "Phase No",
                type: "input",
                value: p?.phaseNo || "",
                onChange: (e) => handlePhaseChange(idx, "phaseNo", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: phaseErrors?.[idx]?.phaseNo || "",
                required: "*"
            },
            {
                name: "wingNo",
                label: "Wing No",
                type: "input",
                value: p?.wingNo || "",
                onChange: (e) => handlePhaseChange(idx, "wingNo", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: phaseErrors?.[idx]?.wingNo || "",
                required: "*"
            },
            {
                name: "mahareraNo",
                label: "Maharera No",
                type: "input",
                value: p?.mahareraNo || "",
                onChange: (e) => handlePhaseChange(idx, "mahareraNo", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: phaseErrors?.[idx]?.mahareraNo || ""
            }
        ]
    });

    const formsByTab = {
        projectDetails: projectDetailsForm
    };

    return (       
            <div className="container my-2" style={{ padding: "20px" }}>
                <h6 style={{ fontSize: "16px", marginBottom: "15px" }}>
                    Add New Project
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
                    // Show phase details form
                    <div>
                        {phaseData.map((pa, index) => (
                        <React.Fragment key={pa.id}>
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <strong>{`Phase No ${index+1} of ${phaseData.length}`}</strong>
                                {/* Remove button only for non-first phase */}
                                    {index !== 0 && (
                                        <button type="button" className="app-button app-primary" onClick={() => handleRemovePhase(index)}>
                                            Remove
                                        </button>
                                    )}
                            </div>

                            {/* Phase Details Form */}
                            <InputFormCreator
                                paIndex={index} 
                                form={buildPhaseDetailsForm(pa, index)}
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
                                        Submit
                                        </button>
    
                                        <button
                                        type="button"
                                        className="app-button app-primary"
                                        onClick={handleAddPhase}
                                        >
                                        + Add Another Phase
                                        </button>
                                    </div>
                                    
                    </div>                    
                    ) : (
                        <InputFormCreator key={selectedTab} form={formsByTab[selectedTab]} onSubmit={handleSubmit} />
                )}                    
                </div>                
            </div>
    </div>
    );
}

export default AddProject;
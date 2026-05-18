import React, { useState , useEffect} from 'react';
import { FaBuilding  } from "react-icons/fa";
import { AiOutlineUser } from "react-icons/ai";
import { toast } from 'react-toastify';
import Constants from '../../Constants';
import InputFormCreator from '../../Constants/InputFormCreator';
import {validateByType} from '../../Constants/Utils/index';
import {v4 as uuidv4 } from "uuid";
import { getPropertyAPI,getSectionAPI, getUnitDetailsAPI} from "../../BaseCommunication/action";
import { Placeholder } from 'react-bootstrap';
import { LandOwnerList } from '../../Constants';

    const sections = [
        { label: "Landowner Details", icon: <AiOutlineUser size={20} />, createLabel: "Landowner Details" },
        { label: "Flat Details", icon: <FaBuilding   size={20} />, createLabel: "Flat Details" }
    ];

    const initialData = {      
        projectName: "",
        landOwnerName: "",
        mobileNo: ""        
    };

    const initialFlatData = [{
        id: uuidv4(),
        reraCarpetArea: "",
        wing: "",
        flatNo: "",
        flatType: ""
    }];

const AddFlatAllotment = () => {
    const [data, setData] = useState(initialData);
    const [flatData, setFlatData] = useState(initialFlatData);

    //error states for project
    const [errors, setErrors] = useState({});
    const [flatErrors, setFlatErrors] = useState([{}]);
    const [projectList, setProjectList] = useState([]);
    const [sectionList, setSectionList] = useState([]);
    const [unitList, setUnitList] = useState([]);
    const [activeFlatIndex, setActiveFlatIndex] = useState(0);
    const [expandedSection, setExpandedSection] = useState(0);
    const [selectedTab, setSelectedTab] = useState("landownerDetails");
    const [projectSearch, setProjectSearch] = useState("");
    const [isSearching, setIsSearching] = useState(false);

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

    useEffect(() => {
            if (!data.projectName) return;
    
            const fetchSections = async () => {                
                    try {
                        const resp = await getSectionAPI(data.projectName,1, 50, "", "");
                        const sectionData = await resp.json();
                        //console.log("res from section api =",sectionData);
    
                        // API gives projectData array     
                        const sectionList = Array.isArray(sectionData) ? sectionData : [];
                        setSectionList(sectionList);
    
                    } catch (error) {
                        console.error("Error fetching sections:", error);
                    }
            };    
            fetchSections();        
        },[data.projectName]);
    
    useEffect(() => {
        if (!data?.projectName) return;

        flatData.forEach((flat, index) => {
            // Required fields
            if (!flat.wing || !flat.flatNo || flat.reraCarpetArea) return;
          
            const fetchUnitDetails = async () => {
            try {
                const resp = await getUnitDetailsAPI(
                data.projectName, // single project
                flat.wing,
                flat.flatNo,
                1,
                50,
                "",
                ""
                );

                if (!resp?.ok) return;

                const parsed = await resp.json();
                const carpetAreaValue = parsed?.carpetArea ?? "";                

                if (!carpetAreaValue) return;

                //set carpet area in flat data state
                setFlatData(prev => {
                const next = [...prev];

                // Row may have been removed before API returns
                if (!next[index]) return prev;

                next[index] = {
                    ...next[index],
                    reraCarpetArea: carpetAreaValue
                };
                return next;
                });

            } catch (err) {
                console.error("Error fetching carpet area:", err);
            }
            };

            fetchUnitDetails();
        });

    }, [
        data.projectName,
        flatData.map(f => `${f.wing}-${f.flatNo}`).join("|")
    ]);

    //reset flat data when project name changes
    useEffect(() => {
        if (!data.projectName) return;

        setFlatData([{
            id: uuidv4(),
            wing: "",
            flatNo: "",
            flatType: "",
            reraCarpetArea: ""
        }]);

        setFlatErrors([]);
    }, [data.projectName]);

        
    const projectAssetTypeList = projectList.map(pn => ({
                                            value: pn.id,
                                            label: pn.name
                                }));
    
    const selectedUnit = unitList.find(
        unit => String(unit.unitId) === String(data.flatNo)
    );

    const handleToggleSection = (index) => {            
        setExpandedSection(index);
    
            if (sections[index].label === "Landowner Details") {
                setSelectedTab("landownerDetails");    
            } 
            else if (sections[index].label === "Flat Details") {
                setSelectedTab("flatDetails");
            }            
    };

    const createFlatData = () => ({
        id: uuidv4(),
        reraCarpetArea: "",
        wing: "",
        flatNo: "",
        flatType: ""
    });

    const handleAddFlat = () => {
        setFlatData(prev => [
                ...prev,
                createFlatData()
        ]);
        
        setActiveFlatIndex(flatData.length);
        setExpandedSection(1); // index of flat section for rendering UI of add new flat      
    };
    
    const handleInputChange = (field, value) => {
        //console.log("field & value in handleInput =", field, value);
        setData(prev => ({ ...prev, [field]: value }));

        setErrors(prev => {
                    const newErrors = { ...prev };
                                            
                    if (field === "projectName" && (value === "" || value === null || value === undefined)) {                    
                            newErrors.projectName = "Please select project name";                    
                    }
    
                    if (field === "landOwnerName") {                    
                        newErrors.landOwnerName = value.trim() === "" ? "Please select land owner name" : "";                
                    }

                    if (field === "mobileNo") { 
                        let mobileError = validateByType("mobile", value);          

                        newErrors.mobileNo = mobileError ? mobileError : "";                
                    }

                    if(Object.keys(newErrors).length > 0){
                    
                        return newErrors;
                    }else{
                        return {};
                    }
        });
    }

    const handleSelectChange = (field, value, requiredField, label) => {
        //console.log("field & value in handleSelect =", field, value);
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
    
    const validateForm = () => {
        const newErrors = {};
        
        // Other validations...
        if (!data.projectName) {
            newErrors.projectName = "Please select project name";
        }

        if (!data.landOwnerName) {
            newErrors.landOwnerName = "Please select land owner name";
        }

        if (!data.mobileNo) {
            let mobileErr  = validateByType("mobile", data.mobileNo);
            newErrors.mobileNo = mobileErr ? mobileErr : "";
        }

        setErrors(newErrors);

        if (Object.values(newErrors).some(Boolean)) {            
            toast.error("Please fill required fields");
            return false;
        }

        return true;
    }

    const validateFlatDetails = () => {
        let isValid = true;
        const errors = flatData.map((flat) => {
            const err = {};
            if(flat.reraCarpetArea === "" || flat.reraCarpetArea === null || flat.reraCarpetArea === undefined)
            {
                err.reraCarpetArea = "Please select rera carpet area";
            }else{
                err.reraCarpetArea = "";
            } 

            if(flat.wing === "" || flat.wing === null || flat.wing === undefined)
            {
                err.wing = "Please select wing";
            }else{
                err.wing = "";
            } 

            if(flat.flatNo === "" || flat.flatNo === null || flat.flatNo === undefined)
            {
                err.flatNo = "Please select flat number";
            }else{
                err.flatNo = "";
            }

            if(flat.flatType === "" || flat.flatType === null || flat.flatType === undefined)
            {
                err.flatType = "Please select flat type";
            }else{
                err.flatType = "";
            }
    
             // If any error exists → invalid
                        
                if (Object.values(err).some(Boolean)) {
                    isValid = false;
                }
            return err;
        });
            
        setFlatErrors(errors);
            
        if (!isValid) {
            toast.error("Please fill all phase details correctly!");
        }
            
        return isValid;
    };

    const resetForm = () => {
        setData(initialData);
       
        setFlatData(initialFlatData);

        setErrors({});

        setFlatErrors([]);
    };

    const handleRemoveFlat = (index) => {
        if (flatData.length > 1) {
            setFlatData(prev => {
                const next = prev.filter((_, i) => i !== index);
                // adjust active index
                setActiveFlatIndex(a => Math.max(0, Math.min(a, next.length - 1)));
                return next;
            });
        }
    };

   const handleFlatChange = (index, field, value, requiredField, label) => {

        setFlatData(prev => {
            const next = [...prev];
            const current = next[index] || {};

            let updatedRow = { ...current, [field]: value };

            // Wing change resets dependent fields
            if (field === "wing") {
            updatedRow = {
                ...current,
                wing: value,
                flatNo: "",
                flatType: "",
                reraCarpetArea: ""
            };
            }

            // Flat number change resets carpet area (refetched via useEffect)
            if (field === "flatNo") {
                const selectedUnit = sectionList
                ?.find(sec => sec.sectionId === current.wing)
                ?.units?.find(u =>
                String(u.unitNumber) === String(value) ||
                String(u.unitId) === String(value)
                );
                updatedRow = {
                    ...current,
                    flatNo: value,
                    flatType: selectedUnit?.unitType || "",
                    reraCarpetArea: ""  // fetched separately in useEffect
                };
            }

            next[index] = updatedRow;
            return next;
        });

        setFlatErrors(prev => {
            const next = [...(Array.isArray(prev) ? prev : [])];
            const rowErrors = next[index] || {};

            rowErrors[field] =
            value && requiredField ? "" : `Please select ${label}`;

            next[index] = rowErrors;
            return next;
        });
    };

    //console.log("flatData = ",flatData);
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
                if (!validateFlatDetails()) return; 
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
                {   name: "landOwnerName", 
                    label: "Landowner Name", 
                    type: "selectbox",
                    class: "half-width",      
                    selectedOptionList: LandOwnerList,                
                    onChange: (selectedOption) => handleSelectChange("landOwnerName", selectedOption ? selectedOption.value : null, true, "landowner name"),                    
                    value: data.landOwnerName,
                    errorMsg: errors.landOwnerName, 
                    required: "*",
                },
                {   name: "mobileNo", 
                    label: "Mobile No", 
                    type: "input",
                    value: data.mobileNo,
                    onChange: (e) => handleInputChange("mobileNo", e.target.value),                    
                    class: "half-width",
                    max: 10,
                    errorMsg: errors.mobileNo,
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
    // Build a form descriptor for a specific flat (per-index)
    const buildFlatDetailsForm = (flatDataItem, idx) => {
        const wingOptions = sectionList.map(sc => ({ value: sc.sectionId, label: sc.sectionName }));

        const sectionForFlat = sectionList.find(sec => String(sec.sectionId) === String(flatDataItem?.wing));
        //console.log("sectionForFlat =", sectionForFlat);

        const flatNoOptions = sectionForFlat?.units?.map(unit => ({ value: unit.unitId, label: unit.unitNumber })) || [];
        //console.log("flatNoOptions =", flatNoOptions);
        
        return {
            input: [
                {
                    name: "wing",
                    label: "Wing",
                    type: "selectbox",
                    selectedOptionList: wingOptions,
                    value: flatDataItem?.wing || "",
                    onChange: (selectedOption) => handleFlatChange(idx, "wing", selectedOption ? selectedOption.value : null, true, "wing"),
                    class: "half-width",
                    errorMsg: flatErrors?.[idx]?.wing || "",
                    required: "*"
                },
                {
                    name: "flatNo",
                    label: "Flat No",
                    type: "selectbox",
                    selectedOptionList: flatNoOptions,
                    value: flatDataItem?.flatNo || "",
                    onChange: (selectedOption) => handleFlatChange(idx, "flatNo", selectedOption ? selectedOption.value : null, true, "flat number"),
                    class: "half-width",
                    errorMsg: flatErrors?.[idx]?.flatNo || "",
                    required: "*"
                },
                {
                    name: "flatType",
                    label: "Flat Type",
                    type: "input",
                    value: flatDataItem?.flatType || "",
                    class: "half-width",    
                    placeholder: "Auto-filled based on selected flat no",                
                    disabled: true
                },
                {
                    name: "reraCarpetArea",
                    label: "RERA Carpet Area",
                    type: "input",
                    value: flatDataItem?.reraCarpetArea ? `${flatDataItem.reraCarpetArea} sq.ft` : "",
                    class: "half-width",
                    placeholder: "Auto-filled based on selected flat no",
                    disabled: true
                }
            ]
        };
    };

    const formsByTab = {
        landownerDetails: landOwnerDetailsForm,
    };

    return (       
            <div className="container my-2" style={{ padding: "20px" }}>
                <h6 style={{ fontSize: "16px", marginBottom: "15px" }}>
                    Add Flat Allotment Details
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
                    // Show flat details form
                    <div>
                        {Array.isArray(flatData) ? flatData.map((flat, index) => (
                        <React.Fragment key={flat.id}>
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <strong>{`Flat No ${index+1} of ${flatData.length}`}</strong>
                                {/* Remove button only for non-first flat */}
                                    {index !== 0 && (
                                        <button type="button" className="app-button app-primary" onClick={() => handleRemoveFlat(index)}>
                                            Remove
                                        </button>
                                    )}
                            </div>

                            {/* Flat Details Form */}
                            <InputFormCreator
                                flatIndex={index} 
                                form={buildFlatDetailsForm(flat, index)}
                                onSubmit={handleSubmit}
                            />
                        </React.Fragment>
                        )) : (console.error('Unexpected flatData (not an array):', flatData), null)}
    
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
                                        onClick={handleAddFlat}
                                        >
                                        + Add Another Flat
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

export default AddFlatAllotment;
import React, { useState } from "react";
import InputFormCreator from '../../../Constants/InputFormCreator';
import {SourceNames, TrendType} from "../../../Constants";
import "./CSS/DashboardFilters.css";

const DashboardFilters = ({ onApply, onReset, sessionId }) => {
    const initialFilters = {
            startDate: "",
            endDate: "",
            assignedTo: sessionId,
            source: "",
            trendType: ""
    };
    const [filters, setFilters] = useState(initialFilters);
    
    const handleChange = (name, value) => {
    let finalValue;
    if(name === "startDate" || name === "endDate")
        finalValue = value ? value.split("T")[0] : "";
    else
        finalValue = value;

        setFilters((prev) => ({
        ...prev,
        [name]: finalValue
        }));
    };

    const handleApply = () => {
        if (onApply) {
            onApply(filters); //fetch updated data from parent
        }
    };

    const handleReset = () => {     
        setFilters(initialFilters);
        if (onReset) {
            onReset(initialFilters); //fetch updated data from parent
        }
    };

    const formConfig = {
        input: [
            {
                name: "startDate",
                label: "From Date",
                type: "date",      
                class: "half-width",         
                value: filters.startDate,
                onChange: (date) => handleChange("startDate",date ? date.toISOString() : ""),
                maxDate: true
            },
            {
                name: "endDate",
                label: "To Date",
                type: "date",       
                class: "half-width",        
                value: filters.endDate,
                onChange: (date) => handleChange("endDate",date ? date.toISOString() : ""),
                maxDate: true
            },
            {
                name: "source",
                label: "Source",
                type: "selectbox",
                placeholder: "Search Source",
                class: "half-width",
                selectedOptionList: SourceNames,
                onChange: (selectedOption) => handleChange("source",selectedOption.value), 
                value: filters.source || null
            },
            {
                name: "trendType",
                label: "Trend Type",
                type: "selectbox",               
                placeholder: "Search Trend Type",
                class: "half-width",
                selectedOptionList: TrendType,
                onChange: (selectedOption) => handleChange("trendType",selectedOption.value), 
                value: filters.trendType || null
            }
        ],
        button: [
            { 
                type: "secondary", 
                label: "Apply", 
                onClick: handleApply 
            },
            {
                type: "primary",
                label: "Clear",
                onClick: handleReset
            }            
        ]
    };

    return (
        <div className="filter-container">
            <div className="filter-row">
                <InputFormCreator form={formConfig} />
            </div>         
        </div>
    );
};

export default DashboardFilters;
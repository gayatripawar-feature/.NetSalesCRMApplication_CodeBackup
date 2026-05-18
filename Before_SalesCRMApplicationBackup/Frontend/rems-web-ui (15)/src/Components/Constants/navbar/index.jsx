import Button from "../Button";
import { useTranslation } from "react-i18next";
import styled from "styled-components";
import InputFormCreator from "../InputFormCreator";
import './index.css';

// Expect external controls passed as props to keep navbar decoupled
// Props:
// - setShowFirmForm: function to open enquiry form
// - handleSearchInputChange: function(e) for search input keyup
// - newPageSize: number current page size
// - setNewPageSize: function to update page size
// - getAndSetList: function to trigger data fetch
// - StyledSearchInput: input component
// - ArrowKeysInput: pagination size control component

// Moved outside component to avoid re-creation on each render :
const StyledSearchInput = styled.input`
  width: fit-content;
  background-color: transparent;
  border-color: transparent;
  outline: none;
  font-size: 16px;
  font-weight: 600;
  line-height: 20px;
  color: rgb(30, 30, 30);
  border: 1px solid rgba(0, 0, 0, 0.54);
  padding: 8px;
  border-radius: 4px;
  margin-right: 14px;

  height: 40px;          /* SAME height */
  padding: 0 12px;       /* vertical padding removed */
  line-height: 40px;     
  box-sizing: border-box;
`;

const NavigationBar = ({
    // setShowFirmForm,
    handleSearchInputChange,
    newPageSize,
    setNewPageSize,
    getAndSetList,
    Btntitle,
    BtnVisible,
    startDate,
    endDate,
    onStartDateChange,
    onEndDateChange,
    onSearchDates,
    onClearDates,
    showDateFilters = false,

}) => {
    const [t] = useTranslation();

    const ArrowKeysInput = ({ value, onChange, callApi }) => {
        const handleKeyDown = (e) => {
            if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                const increment = e.key === "ArrowUp" ? 1 : -1;
                const newValue = Math.max(1, Number(value) + increment);
                onChange(newValue);
            }

            if (e.key === "Enter") {
                callApi();
            }
        };

        const handleChange = (e) => {
            // If input is empty, treat as null/empty
            const val = e.target.value;
            if (val === "") {
                onChange("");
            } else {
                onChange(Number(val));
            }
        };
        const handleBlur = () => {
            callApi();
        };
        return (
            <input
                className="value-showentries"
                value={value === 0 || value === null || value === "" ? "" : value}
                placeholder={t("no.of.entries")}
                onChange={handleChange}
                onKeyDown={handleKeyDown}
                onBlur={handleBlur}
                min={1}
                // type="number"
                style={{
                    width: "80px",
                    height: "40px",          // SAME height
                    padding: "0 12px",       // SAME padding
                    lineHeight: "40px",
                    boxSizing: "border-box",
                    border: "1px solid rgba(0,0,0,0.54)",
                    borderRadius: "4px",
                    fontSize: "16px",
                }}
            />
        );
    };
    const dateFormConfig = {
        row: true,
        input: [
            {
                type: "date",
                label: "Start Date",
                name: "startDate",
                value: startDate,
                maxDate: true,
                onChange: onStartDateChange,
                style: { width: "130px" },
            },
            {
                type: "date",
                label: "End Date",
                name: "endDate",
                value: endDate,
                onChange: onEndDateChange,
                minDate: startDate,
                maxDate: true,
                style: { width: "130px" },
            },
        ],
        button: [],
    };

    return (
        <div className="inline-filters-container">           
            {showDateFilters && ( 
            <div className="input-form-horizontal" >               
                <>
                    <InputFormCreator form={dateFormConfig} />  
                    <Button
                        title="Clear"
                        type="secondary"
                        onclick={onClearDates}
                        style={{ height: "40px", marginTop: "6px" }}
                    />                
                </>                
            </div> 
            )}            

                <div> 
                 <StyledSearchInput
                        placeholder={t("search")}
                        className="input-search-mycomplaint"
                        //onKeyUp={(e) => handleSearchInputChange && handleSearchInputChange(e)}
                        onChange={handleSearchInputChange}
                    /> 
               
                <ArrowKeysInput
                    value={newPageSize}
                    onChange={(val) => {
                        if (Number(val) >= 0 && setNewPageSize) {
                            setNewPageSize(Number(val));
                        }
                    }}
                    callApi={getAndSetList}
                />
            </div>
       
         </div>
    );
};

export default NavigationBar;
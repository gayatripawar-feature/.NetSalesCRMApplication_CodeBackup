import { useState, useEffect, useRef } from 'react';
import './index.css';
import { useTranslation } from "react-i18next";

const Dropdown = (props) => {
  const [t] = useTranslation();
  const { defaultActive, placeholder, type, disabled, optionsList = [] , value} = props;
  const [isOptionsOpen, setIsOptionsOpen] = useState(false);
  const [selectedOption, setSelectedOption] = useState();
  const dropdownRef = useRef(null);

  //code added for closing dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e) => {
      const path = e.composedPath?.() || [];
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOptionsOpen(false);
      }       
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (typeof defaultActive !== 'undefined') {
      setSelectedOption(defaultActive);
    }
    else {
      setSelectedOption(-1);
    }
  }, [defaultActive]);

  const toggleOptions = () => {
    setIsOptionsOpen(!isOptionsOpen);
  };

  const setSelectedThenCloseDropdown = (option, index) => {
    setSelectedOption(index);
    setIsOptionsOpen(false);
    if (props.onChange) {
      // If option is an object with a `value` property, pass that; otherwise pass the option itself
      if(typeof option === 'object')
      {
        props.onChange(option.value);
      }
      else{
        props.onChange(option);
      }
    }
  };

  const handleKeyDown = (index) => (e) => {
    switch (e.key) {
      case " ":
      case "SpaceBar":
      case "Enter":
        e.preventDefault();
        // Ensure we pass the option value and index on keyboard select
        setSelectedThenCloseDropdown(optionsList[index], index);
        break;
      default:
        break;
    }
  };

  const handleListKeyDown = (e) => {
    switch (e.key) {
      case "Escape":
        e.preventDefault();
        setIsOptionsOpen(false);
        break;
      case "ArrowUp":
        e.preventDefault();
        setSelectedOption(
          selectedOption - 1 >= 0 ? selectedOption - 1 : optionsList.length - 1
        );
        break;
      case "ArrowDown":
        e.preventDefault();
        setSelectedOption(
          selectedOption == optionsList.length - 1 ? 0 : selectedOption + 1
        );
        break;
      default:
        break;
    }
  };
  
  const hasOptions = Array.isArray(props?.optionsList) && props.optionsList.length > 0;
  
  return (
    <div className="dropdown-wrapper" ref={dropdownRef}>
      <div className={`dropdown-container ${hasOptions ? '' : 'no-options'}`} >
        <button
          type="dropdown-button"
          aria-haspopup="listbox"
          aria-expanded={isOptionsOpen}
          className={`dropdown-button ${isOptionsOpen ? "expanded" : ""} ${selectedOption === -1 ? "label" : ""}`}
          onClick={toggleOptions}
          onKeyDown={handleListKeyDown}
          disabled={!hasOptions || props.disabled}
        >
          {type === "dropdown-addWorkflow" ? (
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <span>{placeholder}</span>
              <span>
                <img src={DropdownIcon} />
              </span>
            </div>
          ) : hasOptions && selectedOption > -1 ? (
            // support option being string or object { label, value }
            typeof props.optionsList[selectedOption] === 'object'
              ? props.optionsList[selectedOption].label ?? String(props.optionsList[selectedOption].value ?? '')
              : props.optionsList[selectedOption]
          ) : (
            placeholder || "Select Option"
          )}
        </button>

        {isOptionsOpen && hasOptions && (
          <ul
            className={`dropdown-options ${isOptionsOpen ? "show" : ""}`}
            style={{ height: "300px", overflowY: "auto" }}
            role="listbox"
            aria-activedescendant={optionsList?.[selectedOption]}
            tabIndex={-1}
            onKeyDown={handleListKeyDown}
          >
            {optionsList.map((option, index) => {
              const optionId = typeof option === 'object' ? String(option.value ?? index) : String(option);
              const optionLabel = typeof option === 'object' ? option.label ?? String(option.value ?? '') : option;
              return (
                <li
                  key={
                    typeof option === "object"
                      ? option.value
                      : option
                  }
                  id={optionId}
                  role="dropdown-option"
                  aria-selected={selectedOption == index}
                  tabIndex={0}
                  onKeyDown={handleKeyDown(index)}
                  onClick={() => {
                    setSelectedThenCloseDropdown(option, index);
                  }}
                >
                  {optionLabel}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {props.errorMsg ? <p className="errorMsg">{props.errorMsg}</p> : ""}
    </div>
  );
}

export default Dropdown
import { useState, useEffect, useRef, forwardRef } from "react";
import PhoneInput from "react-phone-input-2";
// import MaterialIcon from "material-icons-react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import Switch from "react-switch";
import Button from "../Button";
// import DXFPreview from "./DXFPreview";
import Input from "../Input";
import Dropdown from "../Dropdown";
import InputMulti from "../InputMulti";
import Select, { components } from "react-select";
import { useTranslation } from "react-i18next";
// import ArrowIcon from "../../assets/images/arrow_icn.svg";
// import toggleIcon from "../../assets/images/toggle_close.svg";
// import DropdownIcon from "../../assets/images/icons/down-arrow.svg";
// import DeleteIcon from "../../assets/images/delete_icn.svg";
import "./index.css";
import { Typography, Box, useMediaQuery, useTheme, Checkbox, FormControlLabel, FormGroup } from '@mui/material';
import Grid from '@mui/material/Grid2';
import Constants from '../../Constants';
import { FaFileDownload, FaPlus, FaUpload } from "react-icons/fa";
import { useId } from "react";

const InputFormCreator = (props) => {
  const [t] = useTranslation();
  const {
    form,
    handleFileDelete,
    userType,
    userRoleLists,
    category,
    initialValue,
    togglePasswordFields,
    userCategoryLists,
    setShowWorkflowMenu,
    showWorkflowMenu,
    serviceCategory,
    workflowCategoryList,
    value,
    selectedOptionList,
    setValue,
    userTypeOptions,
    handleChangeuserType,
    errors,
    coIndex
  } = props;
  const [passwordAsText, setPasswordAsText] = useState(false);
  const [openId, setOpenId] = useState(null);
  const [showPasswordFields, setShowPasswordFields] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const dropdownRef = useRef(null);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const uid = useId();

  const toggle = (itemId) => {
    setOpenId((prevOpenId) => (prevOpenId === itemId ? null : itemId));
    setShowPasswordFields(false);
  };
  const togglePasswordVisibility = () => {
    setPasswordAsText((prev) => !prev);
  };
  // prepare formatted selected option type list for select boxes
  const formattedselectedOptionList = selectedOptionList?.map((asset) => ({ label: asset.name, value: asset.id })) || [];

  // keep selectedOption in sync with incoming `initialValue` prop or selectedOptionList
  useEffect(() => {
    if (initialValue && typeof initialValue === "object") {
      setSelectedOption(formattedselectedOptionList.find((option) => option.value === initialValue.id) || null);
    } else if (initialValue) {
      const matchedSelectedOption = selectedOptionList?.find((asset) => asset.name === initialValue);
      if (matchedSelectedOption) setSelectedOption({ label: matchedSelectedOption.name, value: matchedSelectedOption.id });
    }
  }, [initialValue, selectedOptionList]);
  const handlePasswordFieldsToggle = () => {
    togglePasswordFields();
    setShowPasswordFields(!showPasswordFields);
    setOpenId(null); // Close any open dropdowns when toggling password fields
  };
  const handleDropdownToggle = () => {
    setIsOpen(!isOpen);
  };


  const DropdownIndicator = () => {
    return (
      <div
        className="icon-container"
        style={{
          width: "30px",
          textAlign: "center",
          background: "#EDF0F8CC",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {/* <img src={DropdownIcon} /> */}
      </div>
    );
  };

  const CustomDateInput = forwardRef(({ value, onClick, placeholder, disabled }, ref) => {
    return (
      <input
        ref={ref}
        className="app-input"
        value={value}
        onClick={onClick}
        placeholder={placeholder}
        disabled={disabled}
        readOnly
      />
    );
  });
  return (
    <div>
      <div className="app-form-container">
        {(form?.input || []).map((item, index) => {
          const key = item.id || item.name || `${item.type}-${index}`;
          const { show = true } = item;
          if (item.vanish) return null;
          if (show && item.type === "component") {
            return (
              <div key={key} className={`workflowSteps ${item.class}`}>
                {item.component}
              </div>
            );
          }
          if (show && (item.type === "input-multi-email" || item.type === "input-multi-phone")) {
            return (
              <InputMulti
                label={item.label}
                name={item.name}
                errorMsg={item.errorMsg}
                type={item.type}
                disabled={item.disabled}
                values={item.values}
                onChange={item.onChange}
                key={key}
              />
            );
          }

          if (show && item.type === "input") {

            return (
              <div key={key} className={`app-form-container-item  ${item.class}`}>
                <div className="formLbl">
                  {(item.showInput === true || item.showInput === undefined) ? item.label + ":" : ""}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Input
                    type={item.type}
                    name={item.name}
                    maxLength={item.max}
                    value={item.value ?? ""}
                    disabled={item.disabled}
                    onChange={item.onChange}
                    //if showInput value = true or undefined then show the input else showInput value is false then hide the input 
                    hidden={(item.showInput === true || item.showInput === undefined) ? false : true}
                    placeholder={item.placeholder}
                  />
                  <p className="errorMsg">{errors?.[item.name] || item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "number") {
            return (
              <div key={key} className={`app-form-container-item  ${item.class}`}>
                <div className="formLbl">
                  {(item?.showInput === true || item?.showInput === undefined) ? item?.label + ":" : ""}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Input
                    type={item.type}
                    name={item.name}
                    maxLength={item.max}
                    value={item.value}
                    disabled={item.disabled}
                    onChange={item.onChange}
                    readOnly={item.readOnly}
                    placeholder={item.placeholder}
                    min={item.min}
                    //if showInput value = true or undefined then show the input else showInput value is false then hide the input 
                    hidden={(item?.showInput === true || item?.showInput === undefined) ? false : true}
                  />
                  <p className="errorMsg">{errors?.[item.name] || item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (item.type === "fileupload") {
            return (
              <div key={index} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>

                {/* Hidden file input */}

                <Grid size={{ xs: 12, sm: 6 }} key={index}>
                  {/* <Typography variant="body2" gutterBottom>{item.label}</Typography> */}
                    {(() => {
                      const inputId = coIndex !== undefined ? `file-coIndex-${uid}-${item.fileName}` : `file-input-${index}-${uid}-${item.label}`;
                      return (
                        <>
                          <input
                            id={inputId}
                            type="file"
                            multiple
                            hidden
                            accept=".dxf,.pdf,.jpg,.jpeg,.png"
                            onChange={item.fileChange}
                          />
                          <label
                            htmlFor={inputId}
                            className={`file-choose-label app-button app-secondary`}
                          >
                            <FaUpload size={16} />Choose Files 
                          </label>
                        </>
                      );
                    })()}
                    
                      <Box sx={{ mt: 1 }} key={index}>
                        <Typography  variant="body2" sx={{ fontSize: '0.75rem' }}>
                          {Array.isArray(item.fileName)
                            ? item.fileName.map((f) => f?.name || String(f)).join(", ")
                            : Array.isArray(item.files)
                            ? item.files.map((f) => f?.name || String(f)).join(", ")
                            : item.fileName || item.files || ""}
                        </Typography>
                      </Box>                    
                </Grid>

                {/* Drop area */}
                <div className="dropFilesBg" onDrop={item.onDrop} onDragOver={(event) => event.preventDefault()}>
                  {/* {(item.files?.length || 0) === 0 && (
                    <label>
                      <span className="dragTxt">Drag & drop or Browse</span>
                      <span className="subTxt">
                        Supports <b>.PDF</b>, <b>.JPG</b>, <b>.JPEG</b>, <b>.PNG</b> and <b>.DXF</b> file formats
                      </span>
                      <u onClick={() => document.getElementById(`file-input-${index}`)?.click()}>Browse</u>
                    </label>
                  )} */}

                  {(item.files?.length || 0) > 0 && (
                    <div className="filenameBg">
                      {(item.files || []).map((file, fileIndex) => {
                        const lowerName = file.name.toLowerCase();
                        const isPDF = lowerName.endsWith(".pdf");
                        const isDXF = lowerName.endsWith(".dxf");
                        const isImage = lowerName.endsWith(".jpg") || lowerName.endsWith(".jpeg") || lowerName.endsWith(".png");

                        return (
                          <div key={file.name || fileIndex} className="uploaded-file">
                            <div className="uploadfileThumbfilename">
                              <span>{file.name}</span>
                              <button type="button" onClick={() => handleFileDelete(file)} className="delete-file-btn">
                                {/* <img src={DeleteIcon} alt="Delete" /> */}
                              </button>
                            </div>
                            {isPDF && (
                              <iframe
                                src={URL.createObjectURL(file)}
                                width="50"
                                height="50"
                                style={{ border: "1px solid #ccc", cursor: "pointer" }}
                                onClick={() => window.open(URL.createObjectURL(file), "_blank")}
                                title="PDF Preview"
                              ></iframe>
                            )}
                            {isImage && (
                              <img
                                src={URL.createObjectURL(file)}
                                width="50"
                                height="50"
                                style={{ border: "1px solid #ccc", cursor: "pointer", objectFit: 'cover' }}
                                onClick={() => window.open(URL.createObjectURL(file), "_blank")}
                                alt="Preview"
                              />
                            )}
                            {/* {isDXF && <DXFPreview file={file} />} */}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          }

          if (show && item.type === "file") {
            const inputId = `file-input-${index}-${uid}-${item.label}`;

             return(
             <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>

                <Grid size={{ xs: 12, sm: 6 }}>
                  {(() => {
                    return (
                      <>
                        <div className="file-input-container">
                          <input
                            id={inputId}
                            className="custom-file-input file-hidden-input"
                            type="file"
                            disabled={item.disabled}
                            accept={item.accept || ".pdf,.jpg,.jpeg,.png"}
                            onChange={item.fileChange}
                          />

                          <label
                            htmlFor={inputId}
                            className={`file-choose-label app-button app-secondary`}
                            >
                              <FaUpload size={16} />Choose File
                            </label>
                                                      
                            {/* FILE NAME DISPLAY */}
                              {item?.fileName && (
                                <div className="file-name">
                                  {item?.fileName?.name || item?.fileName || item?.fileName?.url}
                                </div>
                              )}

                          {/* FILE NAME DISPLAY */}
                          {/* {item?.fileName && (
                            <div className="file-name">
                              {item?.fileName?.name || item?.fileName?.url}
                            </div>
                          )} */}

                          {item.errorMsg && (
                            <p className="errorMsg">{item.errorMsg}</p>
                          )}
                        </div>
                      </>
                    );
                  })()}
                </Grid>
              </div>
            );
          }

          if (show && item.type === "date") {
            const maxDate = new Date();
            const isStartOrEndDate = item.label?.toLowerCase().startsWith("start date") ||
              item.label?.toLowerCase().startsWith("end date");
            const datePickerClass = isStartOrEndDate ? "form-item-datepicker" : "";
            return (
              <div key={key} className={`app-form-container-item ${datePickerClass} ${item.class}`}>
                <div className="formLbl">{(item.showInput === true || item.showInput === undefined) ? item.label + ":" : ""}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  {(item.showInput === true || item.showInput === undefined) && (
                    <>
                      <DatePicker
                        selected={item.value}
                        onChange={(date) => item?.onChange(date)}
                        minDate={item.minDate}
                        maxDate={item.maxDate ? maxDate : ""}
                        dateFormat="dd/MM/yyyy"
                        showMonthDropdown
                        showYearDropdown
                        dropdownMode="select"
                        yearDropdownItemNumber={100}
                        customInput={<CustomDateInput placeholder={item.placeholder || ''} disabled={item.disabled} />}
                        style={{ width: "100%", border: Constants.formInputBorderColor, position: "relative" }}
                      />
                      <p className="errorMsg">{item.errorMsg}</p>
                    </>
                  )}
                </div>
              </div>
            );
          }
          if (show && item.type === "domain") {
            return (
              <div key={key} className="app-form-container-item">
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <div className="domainInput">
                    <Input
                      type={item.type}
                      name={item.name}
                      maxLength={item.max}
                      value={item.value}
                      disabled={item.disabled}
                      onChange={item.onChange}
                    />
                    <label>{item.label1}</label>
                  </div>
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "password") {
            return (
              <div key={key} className="app-form-container-item">
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation pwd">
                  <Input
                    type={passwordAsText ? "text" : "password"}
                    name={item.name}
                    value={item.value}
                    maxLength={item.max}
                    onChange={item.onChange}
                  />
                  <div className="pwdBg">
                    {passwordAsText ? (
                      <div onClick={(e) => setPasswordAsText(!passwordAsText)}>
                        eye on
                        {/* <MaterialIcon icon={"visibility"} size={24} color="#353941" /> */}
                      </div>
                    ) : (
                      ""
                    )}
                    {!passwordAsText ? (
                      <div onClick={(e) => setPasswordAsText(!passwordAsText)}>
                        eye off
                        {/* <MaterialIcon icon={"visibility_off"} size={24} /> */}
                      </div>
                    ) : (
                      ""
                    )}
                  </div>
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "changepassword") {
            return (
              <div className={`app-form-container-item ${item.class}`} key={key}>
                <div className="formLbl">
                  {item.label}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation pwd">
                  <Input
                    type={passwordAsText ? "text" : "password"}
                    name={item.name}
                    value={item.value}
                    placeholder={item.placeholder}
                    disabled={item.disabled}
                    onChange={item.onChange}
                  />
                  <div className="pwdBg">
                    <button onClick={handlePasswordFieldsToggle}>{item.changepwd}</button>
                  </div>
                </div>
              </div>
            );
          }

          if (show && showPasswordFields && item.type === "mapcordinatesnew") {
            return (
              <div key={key} className="newpwdBg">
                <button className="toggleClose" onClick={handlePasswordFieldsToggle}>
                  {/* <img src={toggleIcon} alt="Toggle Close" /> */}
                </button>
                <h4>Create new password</h4>
                {show && item.type === "mapcordinatesnew" && (
                  <div>
                    <div className="newpwdfield">
                      <div className="formLbl">
                        {item.label1 + ":"}
                        <span className="requiredTxt">*</span>
                      </div>
                      <div className="withValidation pwd">
                        <Input
                          type={passwordAsText ? "text" : "password"}
                          name={item.name1}
                          value={item.value1}
                          maxLength={item.max}
                          onChange={item.onChange1}
                        />
                        <div className="pwdBg">
                          {passwordAsText ? (
                            <div onClick={(e) => setPasswordAsText(!passwordAsText)}>
                              {/* <MaterialIcon icon={"visibility"} size={24} color="#353941" /> */}
                            </div>
                          ) : (
                            ""
                          )}
                          {!passwordAsText ? (
                            <div onClick={(e) => setPasswordAsText(!passwordAsText)}>
                              {/* <MaterialIcon icon={"visibility_off"} size={24} /> */}
                            </div>
                          ) : (
                            ""
                          )}
                        </div>
                        <p className="errorMsg">{item.errorMsg1}</p>
                      </div>
                    </div>
                    <div className="newpwdfield">
                      <div className="formLbl">
                        {item.label2 + ":"}
                        <span className="requiredTxt">*</span>
                      </div>
                      <div className="withValidation">
                        <Input
                          type="password"
                          name={item.name2}
                          value={item.value2}
                          maxLength={item.max}
                          onChange={item.onChange2}
                        />
                        <p className="errorMsg">{item.errorMsg2}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          }
          if (show && item.type === "mapcordinates") {
            return (
              <div key={key} className="app-form-container-item">
                <div className="formLbl">
                  Default Map Coordinates: <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <div className="coordinates-input">
                    <div className="mapInput">
                      <Input type={item.type} name={item.name1} value={item.value1} onChange={item.onChange1} />
                      <label>{item.label1}</label>
                    </div>
                    <div className="mapInput">
                      <Input type={item.type} name={item.name2} value={item.value2} onChange={item.onChange2} />
                      <label>{item.label2}</label>
                    </div>
                  </div>
                  <p className="errorMsg mapError">
                    <label>{item.errorMsg1}</label>
                    <label>{item.errorMsg2}</label>
                  </p>
                </div>
              </div>
            );
          }
          if (show && item.type === "mapcordinates2") {
            return (
              <div key={key} className="app-form-container-item">
                <div className="formLbl">Map Coordinates:</div>
                <div className="withValidation">
                  <div className="coordinates-input">
                    <div className="mapInput">
                      <Input type={item.type} name={item.name1} value={item.value1} onChange={item.onChange1} />
                      <label>{item.label1}</label>
                    </div>
                    <div className="mapInput">
                      <Input type={item.type} name={item.name2} value={item.value2} onChange={item.onChange2} />
                      <label>{item.label2}</label>
                    </div>
                  </div>
                  <p className="errorMsg mapError">
                    <label>{item.errorMsg1}</label>
                    <label>{item.errorMsg2}</label>
                  </p>
                </div>
              </div>
            );
          }
          if (show && item.type === "tel") {
            return (
              <div key={key} className="app-form-container-item">
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <PhoneInput
                    inputProps={{
                      name: item.name,
                      required: true,
                      autoFocus: true,
                    }}
                    country={"us"}
                    value={item.value}
                    onChange={(phone) => item.onChange(phone)}
                    isValid={(value, country) => {
                      if (value.match(/12345/)) {
                        return "Invalid value: " + value + ", " + country.name;
                      } else if (value.match(/1234/)) {
                        return false;
                      } else {
                        return true;
                      }
                    }}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "checkboxlabel") {
            return (
              <div key={key} className="checkboxlabel">
                <label>{item.label}</label>
              </div>
            );
          }
          if (show && item.type === "checkbox") {
           return (
              <div key={key} className="checkboxItem">
                <input
                  type="checkbox"
                  id={item.name}
                  checked={item.value || false}
                  onChange={item?.onChange}                  
                />
                <label htmlFor={item.name}>{item.label}</label>
              </div>
            );
          }      
          if (show && item.type === "checkboxerror") {
            return (
              <div key={key} className="withValidationcheckbox">
                <p className="errorMsg">{item.errorMsg}</p>
              </div>
            );
          }
          if (show && item.type === "textbox") {
            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">{item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <textarea
                    name={item.name}
                    id="w3review"
                    rows="3"
                    cols="60"
                    maxLength="5000"
                    value={item.value}
                    disabled={item.disabled}
                    onChange={item.onChange}
                    placeholder={item.placeholder}
                    className={item.classname}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "multi-select") {
            const defaultValues = userType
              ? userType.map((value) => {
                const index = userRoleLists?.findIndex((userType) => userType.name === value);
                return { label: value, value: value };
              })
              : [];

            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Select
                    isMulti
                    name="userType"
                    placeholder={t("selectOption")}
                    options={userTypeOptions} // Now correctly formatted
                    value={userTypeOptions.filter((option) => userType.includes(option.value))} // Match selected roles
                    onChange={handleChangeuserType}
                    getOptionLabel={(e) => (
                      <div aria-label={userTypeOptions.filter((option) => userType.includes(option.value))} style={{ opacity: e.isDisabled ? 1 : 1 }}>{e.label}</div>
                    )}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          
          if (show && item.type === "multi-select-attribute") {
            const defaultValues = category
              ? category.map((value) => {
                const index = userCategoryLists?.findIndex((category) => category.name === value);
                return { label: value, value: index };
              })
              : [];
            //console.log("category", category)
            //console.log("defaultValuesdefaultValuescategory", userCategoryLists)
            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Select
                    isMulti={item.isMulti || true}
                    name={item.name}
                    placeholder={item.placeholder}
                    defaultValue={defaultValues}
                    options={item.list.map((value, index) => ({ label: value, value: index }))}
                    onChange={(selectedOptions) => {
                      const selectedValues = selectedOptions.map((option) => option.value);
                      item.onChange(selectedValues);
                    }}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "multi-select-add") {
            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Select
                    isMulti
                    name={item.name}
                    placeholder={t("selectOption")}
                    options={item.list.map((value, index) => ({ label: value, value: index }))}
                    onChange={(selectedOptions) => {
                      const selectedValues = selectedOptions.map((option) => option.value);
                      item.onChange(selectedValues);
                    }}
                    style={{
                      WebkitAppearance: 'menulist',
                      color: 'black',
                      fontSize: '16px',
                    }}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "multi-select-customer") {
            // --- Select All Logic ---
            const SELECT_ALL_VALUE = "select-all";
            const DESELECT_ALL_VALUE = "deselect-all";
            const originalOptions = item.list.map((customerName, index) => ({
              label: customerName,
              value: index,
            })) || [];

            const parentSelectedIndices = Array.isArray(item.value) ? item.value : [];
            const allOriginalIndicesSelected =
              originalOptions.length > 0 && parentSelectedIndices.length === originalOptions.length;

            // Show 'Select All' or 'Deselect All' depending on selection
            const selectAllOrDeselectAllOption = allOriginalIndicesSelected
              ? { label: "Deselect All Customers", value: DESELECT_ALL_VALUE }
              : { label: "Select All Customers", value: SELECT_ALL_VALUE };
            const optionsWithSelectAll = [selectAllOrDeselectAllOption, ...originalOptions];

            // Remove 'Select All/Deselect All Customers' from the selected values after selection
            let selectValue = originalOptions.filter((option) => parentSelectedIndices.includes(option.value));

            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Select
                    isMulti
                    name={item.name}
                    placeholder={t("selectOption")}
                    options={optionsWithSelectAll}
                    value={selectValue}
                    onChange={(selectedOptions, actionMeta) => {
                      let newSelectedIndices = [];
                      const isSelectAllAction = actionMeta.option?.value === SELECT_ALL_VALUE;
                      const isDeselectAllAction = actionMeta.option?.value === DESELECT_ALL_VALUE;
                      const isRemoveSelectAll = actionMeta.action === 'remove-value' && (actionMeta.removedValue?.value === SELECT_ALL_VALUE || actionMeta.removedValue?.value === DESELECT_ALL_VALUE);

                      if (actionMeta.action === "select-option" && isSelectAllAction) {
                        newSelectedIndices = originalOptions.map((option) => option.value);
                      } else if (actionMeta.action === "select-option" && isDeselectAllAction) {
                        newSelectedIndices = [];
                      } else if (
                        (actionMeta.action === "deselect-option" && (isSelectAllAction || isDeselectAllAction)) ||
                        actionMeta.action === "clear" ||
                        isRemoveSelectAll
                      ) {
                        newSelectedIndices = [];
                      } else {
                        const regularSelectedOptions = selectedOptions
                          ? selectedOptions.filter((option) => option.value !== SELECT_ALL_VALUE && option.value !== DESELECT_ALL_VALUE)
                          : [];

                        // Check if all original options are now selected after this change
                        const allSelected =
                          originalOptions.length > 0 && regularSelectedOptions.length === originalOptions.length;

                        if (allSelected) {
                          newSelectedIndices = originalOptions.map((option) => option.value);
                        } else {
                          newSelectedIndices = regularSelectedOptions.map((option) => option.value);
                        }
                      }
                      item.onChange(newSelectedIndices);
                    }}
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }

          if (show && item.type === "multi-select-categories") {
            // --- Select/Deselect All Logic ---
            const SELECT_ALL_VALUE = "select-all";
            const DESELECT_ALL_VALUE = "deselect-all";
            const originalOptions = item.list.map((name, index) => ({
              label: name,
              value: index,
            })) || [];

            const parentSelectedIndices = Array.isArray(item.value) ? item.value : [];
            const allOriginalIndicesSelected =
              originalOptions.length > 0 && parentSelectedIndices.length === originalOptions.length;

            // Show 'Select All' or 'Deselect All' depending on selection
            const selectAllOrDeselectAllOption = allOriginalIndicesSelected
              ? { label: item.dropdownType === "attribute" ? "Deselect All Attributes" : "Deselect All Categories", value: DESELECT_ALL_VALUE }
              : { label: item.dropdownType === "attribute" ? "Select All Attributes" : "Select All Categories", value: SELECT_ALL_VALUE };
            const optionsWithSelectAll = [selectAllOrDeselectAllOption, ...originalOptions];

            // Remove 'Select All/Deselect All Categories' from the selected values after selection
            let selectValue = originalOptions.filter((option) => parentSelectedIndices.includes(option.value));

            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Select
                    isMulti
                    name={item.name}
                    placeholder={t("selectOption")}
                    options={optionsWithSelectAll}
                    value={selectValue}
                    onChange={(selectedOptions, actionMeta) => {
                      let newSelectedIndices = [];
                      const isSelectAllAction = actionMeta.option?.value === SELECT_ALL_VALUE;
                      const isDeselectAllAction = actionMeta.option?.value === DESELECT_ALL_VALUE;
                      const isRemoveSelectAll = actionMeta.action === 'remove-value' && (actionMeta.removedValue?.value === SELECT_ALL_VALUE || actionMeta.removedValue?.value === DESELECT_ALL_VALUE);

                      if (actionMeta.action === "select-option" && isSelectAllAction) {
                        newSelectedIndices = originalOptions.map((option) => option.value);
                      } else if (actionMeta.action === "select-option" && isDeselectAllAction) {
                        newSelectedIndices = [];
                      } else if (
                        (actionMeta.action === "deselect-option" && (isSelectAllAction || isDeselectAllAction)) ||
                        actionMeta.action === "clear" ||
                        isRemoveSelectAll
                      ) {
                        newSelectedIndices = [];
                      } else {
                        const regularSelectedOptions = selectedOptions
                          ? selectedOptions.filter((option) => option.value !== SELECT_ALL_VALUE && option.value !== DESELECT_ALL_VALUE)
                          : [];

                        // Check if all original options are now selected after this change
                        const allSelected =
                          originalOptions.length > 0 && regularSelectedOptions.length === originalOptions.length;

                        if (allSelected) {
                          newSelectedIndices = originalOptions.map((option) => option.value);
                        } else {
                          newSelectedIndices = regularSelectedOptions.map((option) => option.value);
                        }
                      }
                      item.onChange(newSelectedIndices);
                    }}
                    closeMenuOnSelect={false}
                    hideSelectedOptions={false}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }

          if (show && item.type === "selectbox") {
            // Prefer field-level list, fallback to global list
            const rawOptions = item.selectedOptionList || selectedOptionList || [];

            // Normalize options (supports name OR mobile)
            const options = rawOptions.map((opt) => ({
              // label: opt.label || opt.name || String(opt.phone || "") ,
              // value: opt.value ?? opt.id,
              // ...opt,
              label:
                opt.label ??
                (opt.leadId
                  ? `Lead ${opt.leadId} - ${opt.name ?? ""}`
                  : opt.name ?? String(opt.phone ?? "")),
              value: opt.value ?? opt.leadId ?? opt.id,
              ...opt,
            }));

            // Resolve selected value: handle both primitive and object values
            let selectedValue = null;
            if (item.value) {
              // If item.value is already an object with value property, use it directly
              if (typeof item.value === 'object' && item.value.value !== undefined) {
                selectedValue = options.find((o) => o.value === item.value.value) || null;
              } else {
                // Otherwise, find by primitive value
                selectedValue = options.find((o) => o.value === item.value) || null;
              }
            }

            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {(item?.showInput === true || item?.showInput === undefined) ? item.label + ":" : ""}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  {(item?.showInput === true || item?.showInput === undefined) && (
                    <>
                      <Select
                        isMulti={false}
                        name={item.name}
                        placeholder={item.placeholder}
                        options={options}
                        value={selectedValue}
                        isClearable
                        isSearchable
                        onChange={(selectedOption) => {
                          // Pass FULL object to parent
                          item.onChange(selectedOption);
                        }}
                        //added for search text change
                        onInputChange={(inputValue, meta) => {
                          if (typeof item.onInputChange !== "function") return;

                          if (item.onInputChange && typeof item.onInputChange !== "function") {
                            console.warn(`${item.name} has invalid onInputChange`);
                            return;
                          }

                          if (meta.action === "input-change" && item.onInputChange) {
                            item.onInputChange(inputValue);
                          }
                          // When user clicks clear (❌ icon)
                          if (meta.action === "input-blur" || meta.action === "menu-close") {
                            if (!inputValue)
                              item.onInputChange("");
                          }
                        }}
                        isDisabled={item.disabled ? item.disabled : false}
                      />
                      <p className="errorMsg">{item.errorMsg}</p>
                    </>
                  )}
                </div>
              </div>
            );
          }
 
          if (show && item.type === "multi-selection") {
            const defaultValues = category
              ? category.map((value) => {
                const index = userCategoryLists?.findIndex((category) => category.name === value);
                return { label: value, value: index };
              })
              : [];
            //console.log("category", category)
            //console.log("defaultValuesdefaultValuescategory", userCategoryLists)
            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Select
                    isMulti={item.isMulti || true}
                    name={item.name}
                    placeholder={item.placeholder}
                    // components={{ DropdownIndicator }}
                    defaultValue={defaultValues}
                    options={item.list.map((value, index) => ({ label: value, value: index }))}
                    onChange={(selectedOptions) => {
                      const selectedValues = selectedOptions.map((option) => option.value);
                      item.onChange(selectedValues);
                    }}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "dropdown") {
            const itemId = `dropdown-${item.label}`;
            return (
              // <div className="app-form-container-item" key={itemId}>
              <div className={`app-form-container-item ${item.class || ''}`} key={itemId}>
                <div className="formLbl" >{item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>

                <Dropdown
                  defaultActive={item.defaultActive}
                  placeholder={item?.placeholder}
                  disabled={item.disabled}
                  optionsList={item.list}
                  onChange={item.onChange}
                  errorMsg={item.errorMsg}
                />
                {item.text ? (
                  <button className="toggleIcon" onClick={() => toggle(itemId)}>
                    {/* <img src={ArrowIcon} /> */}
                  </button>
                ) : (
                  ""
                )}
                {item.textContent && openId === itemId && (
                  <div className="popMsgBody">
                    <p style={{ marginTop: "0px" }}>Dear Customer,</p>
                    <p>{item.textContent}</p>
                    <p style={{ marginBottom: "0px" }}>
                      Best Regards, <br /> abc
                    </p>
                  </div>
                )}
              </div>
            );
          }
          //below dropdown used for add booking form
          if (show && item.type === "dropdown-addWorkflow") {
            const itemId = `dropdown-${item.label}`;
            return (
              <div className="app-form-container-item" key={itemId}>
                <div className="formLbl" >{(item.showInput === true || item.showInput === undefined) ? item.label + ":" : ""} </div>
                {(item.showInput === true || item.showInput === undefined) && (
                  <Dropdown
                    defaultActive={item.defaultActive}
                    placeholder={item?.placeholder}
                    disabled={item.disabled}
                    optionsList={item.list}
                    onChange={(val) => {
                      if (typeof item.onChange !== 'function') return;
                      const v = val && typeof val === 'object' && 'value' in val ? val.value : val;
                      try {
                        // try event-style first
                        item.onChange({ target: { value: v } });
                      } catch (e) {
                        // fallback to raw value
                        try { item.onChange(v); } catch (_) { /* swallow */ }
                      }
                    }}
                    errorMsg={errors?.[item.name] || item.errorMsg}
                    value={item.value}
                  />
                )}
              </div>
            );
          }
          if (show && item.type === "select-editWorkflow") {
            const defaultValue = serviceCategory
              ? {
                label: serviceCategory.name,
                value: workflowCategoryList?.findIndex((category) => category.name === serviceCategory.name),
              }
              : null;

            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">{item.label + ":"}</div>
                <div className="withValidation">
                  <Select
                    style={{ background: "#F1F5F7 !important" }}
                    isMulti={false}
                    name={item.name}
                    value={defaultValue}
                    isDisabled={item.disabled}
                    placeholder={item.placeholder}
                    defaultValue={defaultValue}
                    options={item.list.map((value, index) => ({ label: value, value: index }))}
                    onChange={(selectedOption) => {
                      const selectedValue = selectedOption ? workflowCategoryList[selectedOption.value].name : "";
                      item.onChange(selectedValue, selectedOption.value);
                    }}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "select-asseteditWorkflow") {
            const defaultValue = value
              ? {
                label: value.name,
                value: selectedOptionList?.findIndex((category) => category.name === value.name),
              }
              : null;
            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">{item.label + ":"}</div>
                <div className="withValidation">
                  <Select
                    isMulti={false}
                    name={item.name}
                    value={defaultValue}
                    isDisabled={item.disabled}
                    placeholder={item.placeholder}
                    defaultValue={defaultValue}
                    options={item.list.map((value, index) => ({ label: value, value: index }))}
                    onChange={(selectedOption) => {
                      const selectedValue = selectedOption ? selectedOptionList[selectedOption.value].name : "";
                      item.onChange(selectedValue, selectedOption.value);
                    }}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "switch") {
            return (
              <div key={key} className="app-form-container-item">
                <div className="formswitchLbl">
                  <label>{item.label + ":"}</label>
                </div>
                <div className="withValidationdropdown">
                  <Switch onChange={item.onChange} checked={item.checked} />
                </div>
              </div>
            );
          }
          if (show && item.type === "button") {
            const isDisabled = !!item.disabled;
            return (
              <div key={key} className={`app-form-container-item ${item.class}`} disabled={item.disabled}>
                <div className="formLbl">{item.label + ":"} </div>
                <div className="withValidation">
                  <div className={`container-button ${isDisabled ? 'disabled' : ''}`} style={{ display: "flex", justifyContent: "space-between" }}>
                    <div onClick={() => {
                      setShowWorkflowMenu(!showWorkflowMenu);
                    }} className={`workflow-button ${isDisabled ? 'disabled' : ''}`}>{item.value || item.placeholder}</div>
                    {!isDisabled && (
                      <div
                        className="icon-container"
                        onClick={() => {
                          setShowWorkflowMenu(!showWorkflowMenu);
                        }}
                      >
                        {/* <img  className="arrow-icon-img"  src={DropdownIcon} /> */}
                      </div>
                    )}
                  </div>
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }
          if (show && item.type === "version") {
            return (
              <div key={key} className={`app-form-container-item ${item.class}`}>
                <div className="formLbl">{item.label + ":"} </div>
                <div className="withValidation">
                  <div className="version-container" disabled={item.disabled}>
                    {item.value}
                  </div>
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }

          //Time Picker:
          if (show && item.type === "time") {
            return (
              <div key={key} className={`app-form-container-item ${item.class}`} key={index}>
                <div className="formLbl">
                  {item.label + ":"}
                  <span className="requiredTxt">{item.required}</span>
                </div>
                <div className="withValidation">
                  <Input
                    type="time"
                    name={item.name}
                    value={item.value}
                    disabled={item.disabled}
                    onChange={item.onChange}
                  />
                  <p className="errorMsg">{item.errorMsg}</p>
                </div>
              </div>
            );
          }

          return null;
        })}
      </div>

      <div className="app-form-action-container">
        {(form?.button || []).map((item,index) => (
          <Button key={`${item.label}-${index}`} type={item.type} disabled={item.disabled} onclick={item.onClick} title={item.label} />
        ))}
      </div>
    </div>
  );
};
export default InputFormCreator;

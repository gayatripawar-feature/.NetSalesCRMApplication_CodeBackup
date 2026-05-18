import { salesIdToNameMap, STATUS_UI_MAP, LEAD_TYPE_MAP } from "../../Constants";
/* Regex Definitions */

export const REGEX = {
  NAME: /^[a-zA-Z ]{2,50}$/,
  PAN: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
  AADHAAR: /^[2-9]{1}[0-9]{11}$/,
  MOBILE: /^[6-9]\d{9}$/,
  EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  PINCODE: /^[1-9][0-9]{5}$/,
  DATE: /^\d{4}-\d{2}-\d{2}$/, // yyyy-mm-dd
  GST: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/,
  PHASENO: /^(phase\s*-?\s*)?\d+[a-zA-Z]?$/i,
  WINGNO: /^(wing\s*-?\s*)?[A-Za-z]\d?$/i,
  PROJECTNAME: /^[A-Za-z0-9][A-Za-z0-9\s\-().&@]{2,99}$/,
  LOAN_ACCOUNT_NO: /^[0-9]{2,18}$/,
  BANK_NAME: /^[A-Za-z0-9&().,'\-\/\s]{3,100}$/,
  FIRM_NAME: /^[A-Za-z0-9&().,'\-\/\s]{2,100}$/,
  POSTAL_ADDRESS: /^[A-Za-z0-9\s,.'\-\/#()]{3,200}$/,
  IFSC: /^[A-Z]{4}0[A-Z0-9]{6}$/
};

/* Generic Validators */

export const isRequired = (value) => {
  if (value !== undefined && value !== null && String(value).trim() !== "")
    return true;
  else
    return false;
}

export const matchesRegex = (value, regex) => {
  if (regex.test(value))
    return true;
  else
    return false;
}

/* Field-specific Validators */

export const validateName = (value) => {
  if (!isRequired(value)) return "Name is required";
  if (!matchesRegex(value, REGEX.NAME)) return "Name should only contain letters and spaces!";
  return "";
};

export const validatePAN = (value) => {
  if (!isRequired(value)) return "PAN number is required";
  if (!matchesRegex(value, REGEX.PAN)) return "Invalid PAN format. Format should be: AAAAA1234A";
  return "";
};

export const validateAadhaar = (value) => {
  if (!isRequired(value)) return "Aadhaar number is required";
  if (!matchesRegex(value, REGEX.AADHAAR)) return "Aadhar number must start from numbers 2 to 9 and should be exact 12 digits. For eg. : 223456789123";
  return "";
};

export const validateMobile = (value) => {
  if (!isRequired(value)) return "Mobile number is required";
  if (!matchesRegex(value, REGEX.MOBILE)) return "Mobile number should be exact 10 digits and start from 6,7,8 or 9!";
  return "";
};

export const validateEmail = (value) => {
  if (!isRequired(value)) return "Email is required";
  if (!matchesRegex(value, REGEX.EMAIL)) return "Please enter a valid email address!";
  return "";
};

export const validateGST = (value) => {
  if (!isRequired(value)) return "GST No is required";
  if (!matchesRegex(value, REGEX.GST)) return "Please enter a valid 15-character alphanumeric format for GST No!";
  return "";
};

export const validatePhaseNo = (value) => {
  if (!isRequired(value)) return "Phase No is required";
  if (!matchesRegex(value, REGEX.PHASENO)) return "Please enter a valid phase no. For eg: Phase 1, 3A";
  return "";
};

export const validateWingNo = (value) => {
  if (!isRequired(value)) return "Wing no is required";
  if (!matchesRegex(value, REGEX.WINGNO)) return "Please enter a valid wing no. For eg: Wing A, B1";
  return "";
};

export const validateProjectName = (value) => {
  if (!isRequired(value)) return "Project Name is required";
  if (!matchesRegex(value, REGEX.PROJECTNAME)) return "Please enter a valid project name. Project name can contain letters, numbers, spaces and - ( ) & @. For eg: Green Valley Phase 2, Shivam @ Moshi";
  return "";
};

export const validateLoanAccountNo = (value) => {
  if (!isRequired(value)) return "Loan account no is required";
  if (!matchesRegex(value, REGEX.LOAN_ACCOUNT_NO)) return "Please enter a valid loan account no. For eg. 1234567890123456. It should be between 2 to 18 digits.";
  return "";
};

export const validateBankName = (value) => {
  if (!isRequired(value)) return "Bank name is required";
  if (!matchesRegex(value, REGEX.BANK_NAME)) return "Please enter a valid bank name.";
  return "";
};

export const calculateAreaFromDimensions = (dimensions) => {
  if (!dimensions || typeof dimensions !== "string") return 0;

  return dimensions
    .split("*")                 // ["10", "20", "10"]
    .map(value => Number(value.trim())) // convert to numbers
    .filter(num => !isNaN(num)) // remove invalid values
    .reduce((acc, num) => acc * num, 1); // multiply all
};

export const validateIFSC = (value) => {
  if (!isRequired(value)) return "IFSC code is required";
  if (!matchesRegex(value, REGEX.IFSC)) return "Please enter a valid 11-character IFSC code. For eg. SBIN0001234.";
  return "";
}

export const validatePinCode = (value) => {
  if (!isRequired(value)) return "Pin code is required";
  if (!matchesRegex(value, REGEX.PINCODE)) return "Please enter a valid 6 digit pin code. For eg. 411042.";
  return "";
}

/* Combined Validation (Optional) */

export const validateByType = (type, value) => {
  const validators = {
    name: validateName,
    pan: validatePAN,
    aadhaar: validateAadhaar,
    mobile: validateMobile,
    email: validateEmail,
    gst: validateGST,
    phaseNo: validatePhaseNo,
    wingNo: validateWingNo,
    projectName: validateProjectName,
    loanAccountNo: validateLoanAccountNo,
    bankName: validateBankName,
    IFSCCode: validateIFSC,
    pinCode : validatePinCode
  };

  return validators[type] ? validators[type](value) : "";
};


export const formatDate = (dateStr) => {
  if (!dateStr || dateStr === "0001-01-01T00:00:00") return "";
  const d = new Date(dateStr);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" });
};

// Formats a date-time into a consistent DD/MM/YYYY hh:mm AM/PM format for tables :
export const formatDateForTables = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return isNaN(d.getTime())
    ? '-'
    : d.toLocaleString('en-IN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
};


// Formats a date-time using the browser’s default locale   DD/MM/YYYY hh:mm:ss  for follow up history modal:
export const formatDateTime = (value) => {
  if (!value) return "-";
  const parsed = new Date(value);
  return isNaN(parsed.getTime()) ? "-" : parsed.toLocaleString();
};


// Converts a local datetime string to a UTC ISO string for sending to backend
export const toUtcDateString = (localDateStr) => {
  if (!localDateStr) return null;
  const d = new Date(localDateStr);
  const utcDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
  return utcDate.toISOString(); // Send this to backend
};

// Resolve or find out the username from ID gets from session :
export const resolveUserName = (userId) => {
  if (!userId) return "-";
  const match = salesIdToNameMap.find(
    (u) => u.id === userId
  );
  return match ? match.name : userId;
};


// Returns the name of the user assigned to the lead, or "Not assigned"/ID if unavailable
export const getAssignedUserName = (lead) => {
  const assignedId = lead.leadEnagagements?.[0]?.assignedTo;
  if (!assignedId) return "Not assigned";
  const match = salesIdToNameMap.find(
    (user) => user.id === assignedId
  );
  return match ? match.name : assignedId; // fallback = show ID if not found
};

// Converts backend status values to UI label (API → UI)
export const normalizeStatus = (status = "") => {
  if (!status) return "-";
  const key = status
    .toUpperCase()
    .replace(/_/g, " ")
    .trim();
  return STATUS_UI_MAP[key] || status;
};

// Converts backend lead type to a  UI label (API → UI)
export const normalizeLeadType = (type = "") => {
  if (!type) return "Undefined";
  const key = type.toUpperCase();
  const value = LEAD_TYPE_MAP[key];
  return value
    ? value.charAt(0).toUpperCase() + value.slice(1)
    : "Undefined";
};


export const validateFirmName = (value) => {
  if (!isRequired(value)) return "Firm name is required";
  if (!matchesRegex(value, REGEX.FIRM_NAME))
    return "Firm name should contain only letters and characters like & ( ) . , - /";
  return "";
};

export const validatePostalAddress = (value) => {
  if (!isRequired(value)) return "Postal address is required";
  if (value.trim().length < 3) return "Please enter a valid postal address";
  return "";
};

 // Helper: safely trim any value    
export const safeTrim = (value) => {
        if (value === null || value === undefined || value === "") return "";
        return String(value).trim();
};

export const dateFetch = (value) => {
        // 1. Decode
    const decoded = decodeURIComponent(value);

    // 2. Convert to Date
    const dateObj = new Date(decoded);

    // 3. Format (YYYY-MM-DD)
    const formattedDate = dateObj.toLocaleDateString("en-CA");

    return formattedDate;
};

export const getFileNameFromUrl = (url) => {
  if (!url) return "";

  const fullName = url.split("/").pop().split("?")[0];
  const fileName = fullName.replace(/^Bank_\d+_/, "");

  return decodeURIComponent(fileName);
};
  export const toNumber = (val, key) => {
        const num = Number(val);
        if (isNaN(num)) console.warn(`⚠️ ${key} is not a number, using 0`);
            return !isNaN(num) ? num : 0;
  };

  export const toString = (val, key) => {
        if (!val) console.warn(`⚠️ ${key} is empty`);
            return val || "";
  };

//helper functions for mapping customers (allottee and co-allottee data) for API payload
  export const mapCustomer = (data,isActive, lastUpdatedBy, alloteeTypeName,firstName, middleName, lastName) => ({
            firstName: firstName,
            middleName: middleName,
            lastName: lastName,
            dateOfBirth: new Date(data?.dateOfBirth)?.toISOString(), 
            panNo: toString(data.panNo),
            aadharNo: toNumber(data.aadharNo),
            phone: toNumber(data.mobileNo),
            alternateNo: toNumber(data.alternateMobileNo),
            whatsapp: toNumber(data.whatsAppNo),
            email: toString(data.emailId),
            address: toString(data.address),
            city: toString(data.City),
            state: toString(data.State),
            pinCode: toNumber(data.PinCode),
            occupation: toString(data.occupation),
            isActive: isActive,
            lastUpdatedBy: toString(lastUpdatedBy),
            alloteeTypeName: toString(alloteeTypeName)
  });

  export const mapCustomerCoallottee = (data,isActive, lastUpdatedBy, alloteeTypeName,firstNameCA, middleNameCA, lastNameCA) => ({
            firstName: firstNameCA,
            middleName: middleNameCA,
            lastName: lastNameCA,
            dateOfBirth: new Date(data?.dateOfBirthCoAllottee)?.toISOString(),
            panNo: toString(data.panNoOfCoAllottee),
            aadharNo: toNumber(data.aadharNoOfCoAllottee),
            alternateNo: "",
            whatsapp: "",
            phone: toNumber(data.mobileOfCoAllottee),
            email: toString(data.emailOfCoAllottee),
            city: toString(data.cityOfCoAllottee),
            state: toString(data.stateOfCoAllottee),
            pinCode: toNumber(data.pincodeOfCoAllottee),
            occupation: toString(data.occupationOfCoAllottee),
            isActive: isActive,
            lastUpdatedBy: toString(lastUpdatedBy),
            alloteeTypeName: toString(alloteeTypeName)
  });

export const formatTime = (timeStr) => {
  const date = new Date(`1970-01-01T${timeStr}`);
  
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true // change to false for 24h
  });
};
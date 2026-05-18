import { validateName, validateEmail, validateMobile, isRequired } from "../../../Constants/Utils/index.jsx";
import {SOURCE_NAME} from "../../../Constants";
//   Validate a single lead field
//  field - 'name', 'email', 'phone', 'partnerMobile'
//   value - Value to validate
//   sourceName - Optional: to check if partnerMobile is required
//  * @returns {string} - Error message or empty string if valid

export const validateLeadField = (field, value, sourceName) => {
    switch (field) {
        case "name":
            return validateName(value);
        case "email":
            return value ? validateEmail(value) : "";
        case "phone":
            return validateMobile(value);
        case "partnerMobile":
            // Only validate if sourceName is 'CHANNEL_PARTNER' and value exists
            return sourceName === SOURCE_NAME.CHANNEL_PARTNER && value
                ? validateMobile(value)
                : "";
        default:
            return "";
    }
};

//   Validate full lead form on submit
//   @param {Object} formData - Lead form data
//   @returns {Object} - { fieldName: errorMessage }

export const validateLeadForm = (formData) => {
    const errors = {};
    // Name (required + validation)
    if (!formData.name || !formData.name.trim()) {
        errors.name = "Name is required";
    } else {
        errors.name = validateLeadField("name", formData.name);
    }
    // Phone / Mobile
    if (!formData.phone) {
        errors.phone = "Mobile number is required";
    } else {
        errors.phone = validateLeadField("phone", formData.phone);
    }
    // Email (optional)
    if (formData.email) {
        errors.email = validateLeadField("email", formData.email);
    }
    // Looking for / Interest
    if (!formData.lookingFor) {
        errors.lookingFor = "Please select what you are looking for";
    }
    // Source
    if (!formData.sourceName) {
        errors.sourceName = "Please select source name";
    }
    // Partner Mobile for CHANNEL_PARTNER (conditional)
    if (formData.sourceName === SOURCE_NAME.CHANNEL_PARTNER && formData.partnerMobile) {
        errors.partnerMobile = validateLeadField(
            "partnerMobile",
            formData.partnerMobile,
            formData.sourceName
        );
    }
    return errors;
};
//   Check if the form is valid (no errors)
export const isLeadFormValid = (errors) => {
    return !Object.values(errors).some((err) => err);
};

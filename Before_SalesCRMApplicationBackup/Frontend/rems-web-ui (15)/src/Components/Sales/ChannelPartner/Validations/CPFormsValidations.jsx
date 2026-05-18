import {
    validateFirmName, validatePostalAddress, validateMobile, validateName,
    validatePAN,

} from "../../../Constants/Utils/index";

export const validateChannelPartnerFirm = (data) => {
    const errors = {};
    const firmNameError = validateFirmName(data.firmName);
    if (firmNameError) errors.firmName = firmNameError;

    const mobileError = validateMobile(data.phone);
    if (mobileError) errors.mobile = mobileError;

    const addressError = validatePostalAddress(data.address);
    if (addressError) errors.address = addressError;

    return errors;
};



export const validateChannelPartnerExecutive = (formData) => {
    let errors = {};
    const firmNameError = validateFirmName(formData.firmName);
    if (firmNameError) errors.firmName = firmNameError;

    const nameError = validateName(formData.name);
    if (nameError) errors.name = nameError;

    const mobileError = validateMobile(formData.phone);
    if (mobileError) errors.phone = mobileError;

    if (!formData?.zone?.trim()) {
        errors.zone = "Zone is required";
    }
    return errors;
};
import BaseCommunication from "./BaseCommunication.jsx";
import * as constants from "./constants.jsx";

// Get All :
export const getLeadsAPI = async (pageNo = 1, pageSize = 10, fromDate = "", toDate = "", status = "", searchText = "", assignedTo = "") => {
    const getLeads = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_LEADS}?page=${pageNo}&pageSize=${pageSize}&fromDate=${fromDate}&toDate=${toDate}&status=${status}&search=${searchText}&assignedTo=${assignedTo}`), constants.GET);
    return getLeads.request();
}

// Create Lead api:
export const createLeadAPI = async (leadData) => {
    const createLead = new BaseCommunication(await constants.getFetchHeaders(), constants.CREATE, constants.POST, leadData);
    return createLead.request();
};


// Update Lead :
export const updateLeadByIdAPI = async (id, payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.UPDATE(id), constants.PATCH, JSON.stringify(payload));
    return api.request();
};


// delete a Lead :
export const deleteLeadAPI = async (id) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.DELETE_LEAD(id), constants.DELETE);
    return api.request();
};

// Assign LEad :
export const assignLeadToUserAPI = async (leadId, payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.ASSIGNMENT(leadId), constants.POST, JSON.stringify(payload));
    return api.request();
};

// Get Lead By ID :
export const getLeadByIdAPI = async (id) => {
    if (!id) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.GET_BY_ID(id), constants.GET);
    return api.request();
};

// Save Engagement :
export const saveLeadEngagementAPI = async (leadId, payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.ENGAGEMENTS(leadId), constants.POST, JSON.stringify(payload));
    return api.request();
};

// Reactivate Lead :
export const reactivateLeadAPI = async (leadId, reactivationId, payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.REACTIVATE(leadId, reactivationId), constants.POST, JSON.stringify(payload));
    return api.request();
};

// Manager Approval for Reactivation :
export const managerApprovalAPI = async (leadId, reactivationId, approvalData) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.MANAGER_APPROVAL(leadId, reactivationId), constants.POST, JSON.stringify(approvalData));
    return api.request();
};


// Enquiries :
// Get 
export const getEnquiriesAPI = async (pageNo = 1, pageSize = 10,searchText = "", assignedTo = "", status = "", fromDate = "", toDate = "" ) => {
    const getEnquiries = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_ENQUIRIES}?page=${pageNo}&pageSize=${pageSize}&search=${searchText}&assignedTo=${assignedTo}&status=${status}&fromDate=${fromDate}&toDate=${toDate}`), constants.GET);
    return getEnquiries.request();
}


// Create Enquiries :
export const createEnquiryAPI = async (payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.CREATE_ENQUIRY, constants.POST, JSON.stringify(payload));
    return api.request();
};

// Create reactivation for Visit :
export const reactivateVisitAPI = async (enquiryId, reactivationId, payload) => {
    const url = constants.REACTIVATE_VISIT(enquiryId, reactivationId);
    const body = payload ? JSON.stringify(payload) : undefined;
    const api = new BaseCommunication(await constants.getFetchHeaders(), url, constants.POST, body);
    return api.request();
};

// Manager Approval for Visit Reactivation :
export const visitManagerApprovalAPI = async (enquiryId, reactivationId, approvalData) => {
    const url = constants.VISITMANAGER_APPROVAL(enquiryId, reactivationId);
    const api = new BaseCommunication(await constants.getFetchHeaders(), url, constants.POST, JSON.stringify(approvalData));
    return api.request();
};

export const getPropertyAPI = async (pageNo = 1, pageSize = 50) => {
    const getProperty = new BaseCommunication(await constants.getFetchHeaders(),
        (`${constants.GET_PROJECT_NAME}?page=${pageNo}&pagesize=${pageSize}`), constants.GET);
    return getProperty.request();
}

export const getSectionAPI = async (propertyId, pageNo = 1, pageSize = 50, searchText = "", sort = "") => {
    if (!propertyId) return null; // prevents bad API call

    const getSection = new BaseCommunication(await constants.getFetchHeaders(),
        (`${constants.GET_SECTION(propertyId)}?pageNo=${pageNo}&pageSize=${pageSize}&searchText=${searchText}&sort=${sort}`), constants.GET);
    return getSection.request();
}

export const getUnitDetailsAPI = async (propertyId, sectionId, unitId, pageNo = 1, pageSize = 50, searchText = "", sort = "") => {
    if (!propertyId || !sectionId || !unitId) return null; // prevents bad API call

    const getUnitDetails = new BaseCommunication(await constants.getFetchHeaders(),
        (`${constants.GET_UNIT_DETAILS(propertyId, sectionId, unitId)}?pageNo=${pageNo}&pageSize=${pageSize}&searchText=${searchText}&sort=${sort}`), constants.GET);
    return getUnitDetails.request();
}

export const addBookingAPI = async (bookingData) => {
    const addBooking = new BaseCommunication(
        await constants.getFetchHeaders(),
        constants.ADD_BOOKING,
        constants.POST,
        bookingData
    );
    return addBooking.request();
}

export const getBookingListAPI = async (searchText = "", fromDate = "", toDate = "", pageNo = 0, pageSize = 10) => {
    const getBookingList = new BaseCommunication(
        await constants.getFetchHeaders(), (`${constants.GET_BOOKING_LIST}?search=${searchText}&fromDate=${fromDate}&toDate=${toDate}&page=${pageNo}&pageSize=${pageSize}`), constants.GET)
    return getBookingList.request();
}

export const getBankListAPI = async (pageNo = 0, pageSize = 100, searchText = "", sort = "") => {
    const getBankList = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_BANK_LIST}?pageNo=${pageNo}&pageSize=${pageSize}&searchText=${searchText}&sort=${sort}`), constants.GET);
    return getBankList.request();
}

export const calculateAgreementAPI = async (superBuiltUpArea = 0, squareFeetRate = 0, stampDutyPercentage = 0) => {
    const calcAgreement = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.CALCULATE_AGREEMENT}?superBuiltUpArea=${superBuiltUpArea}&squareFeetRate=${squareFeetRate}&stampDutyPercentage=${stampDutyPercentage}`), constants.GET);
    return calcAgreement.request();
}

export const uploadDocumentAPI = async (formData) => {

    try {
        const response = await fetch(
            constants.UPLOAD_BOOKING_DOCUMENT,
            {
                method: "POST",
                body: formData,   // 👈 DO NOT stringify
                credentials: "include", // only if you need auth cookies
            }
        );

        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(errorText);
        }

        return await response.json();
    } catch (error) {
        console.error("Upload failed:", error);
        throw error;
    }
};

//delete booking
export const deleteBookingAPI = async (payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.DELETE_BOOKING, constants.DELETE, JSON.stringify(payload));
    return api.request();
};

export const getFinancedBankListAPI = async (pageNo = 1, pageSize = 50, searchText = "") => {
    const getFinancedBankList = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_FINANCED_BANK_LIST}?search=${searchText}&page=${pageNo}&pagesize=${pageSize}`), constants.GET);
    return getFinancedBankList.request();
}

export const getFinancedBankerListAPI = async (bankId = 0, pageNo = 1, pageSize = 10) => {
    const getFinancedBankerList = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_FINANCED_BANKER_LIST(bankId)}?bankId=${bankId}&page=${pageNo}&pagesize=${pageSize}`), constants.GET);
    return getFinancedBankerList.request();
}

export const addBankAPI = async (payload) => {
    const addBank = new BaseCommunication(
        await constants.getFetchHeaders(),
        constants.ADD_BANK,
        constants.POST,
        payload
    );
    return addBank.request();
}

export const updateBankAPI = async (bankId, payload) => {
    const updateBank = new BaseCommunication(await constants.getFetchHeaders(), constants.EDIT_BANK(bankId), constants.PATCH, JSON.stringify(payload));
    return updateBank.request();
};

export const deleteBankAPI = async (bankId) => {
    const delBank = new BaseCommunication(await constants.getFetchHeaders(), constants.EDIT_BANK(bankId), constants.DELETE);
    return delBank.request();
};

export const addBankerAPI = async (bankId, payload) => {
    const addBanker = new BaseCommunication(
        await constants.getFetchHeaders(),
        constants.ADD_BANKER(bankId),
        constants.POST,
        payload
    );
    return addBanker.request();
}

export const updateBankerAPI = async (bankId, bankerId, payload) => {
    const updateBanker = new BaseCommunication(await constants.getFetchHeaders(), constants.EDIT_BANKER(bankId, bankerId), constants.PATCH, JSON.stringify(payload));
    return updateBanker.request();
};

export const deleteBankerAPI = async (bankId, bankerId) => {
    const delBanker = new BaseCommunication(await constants.getFetchHeaders(), constants.EDIT_BANKER(bankId, bankerId), constants.DELETE);
    return delBanker.request();
};

// ChannelPartner :
// Create Channel Partner Firm :
export const createChannelPartnerFirmAPI = async (payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.CREATE_CHANNELPARTNER_FIRM, constants.POST, JSON.stringify(payload));
    return api.request();
}

// Get All Channel Partner Firm:
export const getChannelPartnerFirmAPI = async (pageNo = 0, pageSize = 50, searchText = "", sort = "", fromDate = "", toDate = "",) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_CHANNELPARTNERS_FIRM}?page=${pageNo}&pageSize=${pageSize}&search=${searchText}&sort=${sort}&fromDate=${fromDate}&toDate=${toDate}`), constants.GET);
    return api.request();
}


//Update Channel Partner Firm :
export const updateChannelPartnerFirmAPI = async (id, payload) => {
    if (!id) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.UPDATE_CHANNELPARTNER_FIRM(id), constants.PATCH, JSON.stringify(payload));
    return api.request();
}

// Get Channel Partner Firm By ID :
export const getChannelPartnerFirmByIdAPI = async (id) => {
    if (!id) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.GET_CHANNELPARTNER_ID(id), constants.GET);
    return api.request();
}

// Delete Channel Partner Firm :
export const deleteChannelPartnerFirmAPI = async (id) => {
    if (!id) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.DELETE_CHANNELPARTNER_FIRM(id), constants.DELETE);
    return api.request();
}
// Channel Partner Executives :
//Create Channel Partner Executive :
export const createChannelPartnerExecutiveAPI = async (firmId, payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.CREATE_CHANNELPARTNER_EXECUTIVE(firmId), constants.POST, JSON.stringify(payload));
    return api.request();
}

// Update channel Partner Executive :
export const updateChannelPartnerExecutiveAPI = async (firmId, executiveId, payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.UPDATE_CHANNELPARTNER_EXECUTIVE(firmId, executiveId), constants.PATCH, JSON.stringify(payload));
    return api.request();
}

export const deleteChannelPartnerExecutiveAPI = async (firmId, executiveId) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.DELETE_CHANNELPARTNER_EXECUTIVE(firmId, executiveId), constants.DELETE);
    return api.request();
}
// Save Enquiry Engagement
export const saveEnquiryEngagementAPI = async (enquiryId, payload) => {
    const enqEngagement = new BaseCommunication(await constants.getFetchHeaders(), constants.ENQUIRY_ENGAGEMENTS(enquiryId), constants.POST, JSON.stringify(payload));
    return enqEngagement.request();
};

export const updateEnquiryAPI = async (id, payload) => {
    if (!id) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.UPDATE_ENQUIRY(id), constants.PATCH, JSON.stringify(payload));
    return api.request();
}

export const uploadAPFLetter = async (formData) => {    
    const api = new BaseCommunication(await constants.getFetch(), constants.UPLOAD_APF_LETTER, constants.POST, formData);
    return api.request();
};
// Get home loan applicability by Unit ID
export const getHLApplicabilityAPI = async (unitId) => {
    if (!unitId) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.GET_HL_APPLICABILITY(unitId), constants.GET);
    return api.request();
}

export const addHLApplicabilityAPI = async (payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.ADD_HL_APPLICABILITY, constants.POST, JSON.stringify(payload));
    return api.request();
}

export const editHLApplicabilityAPI = async (payload) => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.ADD_HL_APPLICABILITY, constants.PATCH, JSON.stringify(payload));
    return api.request();
}

export const getDashboardSummary = async (startDate = "", endDate = "", assignedTo = "", source = "", trendType = "") => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.DASHBOARD_SUMMARY}?StartDate=${startDate}&EndDate=${endDate}&AssignedTo=${assignedTo}&Source=${source}&TrendType=${trendType}`), constants.GET);
    return api.request();
};

export const getAgreementAPI = async (search = "", fromDate = "", toDate = "", page = "", pageSize = "") => {
    const api = new BaseCommunication(await constants.getFetchHeaders(), (`${constants.GET_AGREEMENT}?Search=${search}&fromDate=${fromDate}&toDate=${toDate}&page=${page}&pageSize=${pageSize}`), constants.GET);
    return api.request();
}

export const getAgreementPOAAPI = async (propertyId = 0) => {
    if(!propertyId) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.GET_AGREEMENT_POA(propertyId), constants.GET);
    return api.request();
}

export const getAgreementLocationAPI = async (propertyId = 0) => {
    if(!propertyId) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.GET_AGREEMENT_LOCATION(propertyId), constants.GET);
    return api.request();
}

export const scheduleAgreementAPI = async (agreementId, payload) => {
    if (!agreementId) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.SCHEDULE_AGREEMENT(agreementId), constants.PUT, JSON.stringify(payload));
    return api.request();
}

export const viewAgreementChecklistAPI = async (agreementId) => {
    if (!agreementId) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.VIEW_AGREEMENT_CHECKLIST(agreementId), constants.GET);
    return api.request();
}

export const updateAgreementChecklistAPI = async (agreementId, payload) => {
    if (!agreementId) return null;
    const api = new BaseCommunication(await constants.getFetchHeaders(), constants.VIEW_AGREEMENT_CHECKLIST(agreementId), constants.PUT, JSON.stringify(payload));
    return api.request();
}
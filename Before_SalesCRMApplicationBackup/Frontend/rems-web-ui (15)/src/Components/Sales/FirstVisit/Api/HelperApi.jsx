import { useCallback } from "react";
import { baseURL } from "../../../BaseCommunication/constants.jsx";
import { VISIT_LOST_STATUS_LIST } from "../../../Constants.jsx";
import { getEnquiriesAPI, saveEnquiryEngagementAPI ,getChannelPartnerFirmAPI} from "../../../BaseCommunication/action.jsx";

// Fetch Lost Enquiries
export const getLostEnquiries = async (page = 1, pageSize = 10, search = "", assignedTo = "", status = "", fromDate = "", toDate = "" ) => {
    try {
        const result = await getEnquiriesAPI(page, pageSize, search, assignedTo, status,  fromDate, toDate);
        return { records: result.data.pagedRecords, total: result.data.totalRecords };
    } catch (err) {
        console.error(err);
        return { records: [], total: 0 };
    }
};


// Fetch All Enquiries (excluding LOST)
export const getEnquiries = async (page = 1, pageSize = 10, search = "", assignedTo = "", status = "", fromDate = "", toDate = "") => {
    try {
        const result = await getEnquiriesAPI(page, pageSize, search, assignedTo, status, fromDate, toDate);
        return { records: result.data.pagedRecords, total: result.data.totalRecords };
    } catch (err) {
        console.error(err);
        return { records: [], total: 0 };
    }
};

// Add a follow-up engagement for an enquiry
export const addFollowUp = async (enquiryId, payload = {}) => {
    try {
        return await saveEnquiryEngagementAPI(enquiryId, payload);
    } catch (err) {
        console.error("addFollowUp error:", err);
        throw err;
    }
};



// get Channel partner api :
export const getChannelPartnerFirm = async (pageNo, pageSize, searchText, sort) => {
    const resp = await getChannelPartnerFirmAPI(pageNo, pageSize, searchText, sort);
    return resp.data;
}
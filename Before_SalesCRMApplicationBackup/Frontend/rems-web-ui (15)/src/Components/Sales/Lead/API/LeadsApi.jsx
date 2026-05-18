import { createLeadAPI, getLeadsAPI, deleteLeadAPI, getLeadByIdAPI, updateLeadByIdAPI, assignLeadToUserAPI, getChannelPartnerFirmAPI } from "../../../BaseCommunication/action.jsx";
// Get All
export const fetchLeadsData = async (pageNo = 1, pageSize = 10, fromDate = "", toDate = "",status = "", searchTerm = "", assignedTo = "") => {
    try {
        const result = await getLeadsAPI(pageNo + 1, pageSize, fromDate, toDate, status, searchTerm, assignedTo); //API expects page no 1
        return {
            totalRecords: result.data.totalRecords || 0,
            pagedRecords: result.data.pagedRecords || []
        };
    } catch (error) {
        console.log("error from leads API =", error);
        return { totalRecords: 0, pagedRecords: [] };
    }
};


// Create Lead API:
export const createLead = async (leadData) => {
    try {
        return await createLeadAPI(leadData);
    } catch (error) {
        console.error("Failed to submit lead:", error);
        throw error;
    }
};


// delete lead api :
export const deleteLeadApi = async (id) => {
    try {
        return await deleteLeadAPI(id);
    } catch (error) {
        console.error("Failed to delete lead:", error);
        throw error;
    }
};

// Get Lead BY Id:
export const fetchLeadById = async (id) => {
    try {
        return await getLeadByIdAPI(id);
    } catch (error) {
        console.error("Failed to fetch lead by id:", error);
        throw error;
    }
};


/* UPDATE LEAD  */
export const updateLeadById = async (id, payload) => {
    try {
        return await updateLeadByIdAPI(id, payload);
    } catch (error) {
        console.error("Failed to update lead:", error);
        throw error;
    }
};

// Assign Lead :
export const assignLeadToUser = async (leadId, payload) => {
    try {
        return await assignLeadToUserAPI(leadId, payload);
    } catch (error) {
        console.error("Failed to assign lead:", error);
        throw error;
    }
};

// get Channel partner api :
export const getChannelPartnerFirm = async (pageNo, pageSize, searchText, sort) => {
    const resp = await getChannelPartnerFirmAPI(pageNo, pageSize, searchText, sort);
    return resp.data;
}

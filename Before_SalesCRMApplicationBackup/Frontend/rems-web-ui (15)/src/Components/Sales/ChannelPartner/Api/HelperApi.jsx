import {
    getChannelPartnerFirmAPI, createChannelPartnerFirmAPI, updateChannelPartnerFirmAPI,
    getChannelPartnerFirmByIdAPI, deleteChannelPartnerFirmAPI, createChannelPartnerExecutiveAPI,
    updateChannelPartnerExecutiveAPI, deleteChannelPartnerExecutiveAPI
} from "../../../BaseCommunication/action";

export const getChannelPartnerFirm = async (pageNo, pageSize, searchText, fromDate, toDate, sort) => {
    const resp = await getChannelPartnerFirmAPI(pageNo, pageSize, searchText, fromDate, toDate, sort);
    return resp;
}

export const createChannelPartnerFirm = async (payload) => {
    try {
        const resp = await createChannelPartnerFirmAPI(payload);
        return resp;
    } catch (error) {
        console.error("Failed to submit Firm:", error);
        throw error;
    }
}

export const updateChannelPartnerFirm = async (id, payload) => {
    try {
        const resp = await updateChannelPartnerFirmAPI(id, payload);
        return resp;
    } catch (error) {
        console.error("Failed to update Firm:", error);
        throw error;
    }
}

export const getChannelPartnerFirmById = async (id) => {
    const resp = await getChannelPartnerFirmByIdAPI(id);
    return resp;
}

export const deleteChannelPartnerFirm = async (id) => {
    try {
        const resp = await deleteChannelPartnerFirmAPI(id);
        return resp;
    } catch (error) {
        console.error("Failed to delete Firm:", error);
        throw error;
    }
}

// Create channel Partner Executive :
export const createChannelPartnerExecutive = async (firmId, payload) => {
    try {
        const resp = await createChannelPartnerExecutiveAPI(firmId, payload);
        return resp;
    } catch (error) {
        console.error("Failed to create Executive:", error);
        throw error;
    }
}


// Update channel Partner Executive :
export const updateChannelPartnerExecutive = async (firmId, executiveId, payload) => {
    try {
        const resp = await updateChannelPartnerExecutiveAPI(firmId, executiveId, payload);
        return resp;
    } catch (error) {
        console.error("Failed to update Executive:", error);
        throw error;
    }
}

//delete channel Partner Executive :
export const deleteChannelPartnerExecutive = async (firmId, executiveId) => {
    try {
        const resp = await deleteChannelPartnerExecutiveAPI(firmId, executiveId);
        return resp;
    } catch (error) {
        console.error("Failed to delete Executive:", error);
        throw error;
    }
}
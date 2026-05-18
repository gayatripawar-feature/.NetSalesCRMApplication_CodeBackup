
import { saveLeadEngagementAPI, createEnquiryAPI, getLeadsAPI, reactivateLeadAPI, managerApprovalAPI } from "../../../BaseCommunication/action.jsx";

export const saveLeadEngagement = async (leadId, payload) => {
    try {
        return await saveLeadEngagementAPI(leadId, payload);
    } catch (error) {
        console.error("Failed to save lead engagement:", error);
        throw error;
    }
};

// Save or Create Enquiry :
export const createEnquiryFromLead = async (payload) => {
    try {
        return await createEnquiryAPI(payload);
    } catch (error) {
        console.error("Failed to create enquiry from lead:", error);
        throw error;
    }
};


// reactivate Lead :
export const reactivateLead = async (leadId, reactivationId, payload) => {
    try {
        return await reactivateLeadAPI(leadId, reactivationId, payload);
    } catch (error) {
        console.error("Failed to reactivate lead:", error);
        throw error;
    }
};

// Manager Approval for Reactivation :
export const managerApproval = async (leadId, reactivationId, body = {}) => {
    try {
        return await managerApprovalAPI(leadId, reactivationId, body);
    } catch (error) {
        console.error("Failed to take manager approval for reactivation:", error);
        throw error;
    }
};

const buildLeadsQuery = ({ pageNumber, pageSize }) => {
    let query = `?page=${pageNumber}&pageSize=${pageSize}`;
    return query;
};

export const fetchLeads = async ({
    type,                 // "PENDING" | "VISIT_SCHEDULED" | "LOST" | "UNDEFINED"
    userId,               // Logged in user
    authenticated,
    userName,
    pageNumber = 1,
    pageSize = 10,
    fromDate = "",
    toDate = "",
    status = null,
    debouncedSearch = ""
} = {}) => {
    try {
        // If the user isn’t logged in or userId is missing:no leads ,prevents unauthorized access:
        if (!authenticated || !userId) {
            return { data: [], total: 0 };
        }
        const query = buildLeadsQuery({
            pageNumber,
            pageSize,
        });

        const result = await getLeadsAPI(pageNumber, pageSize, fromDate, toDate, status, debouncedSearch, userId);
        // if (!response.ok) throw new Error("Failed to fetch leads");

        const records = result?.data?.pagedRecords || [];
        const totalRecords = result?.data?.totalRecords || 0;
        
        return { data: records, total: totalRecords }; // backend total used for pagination
    } catch (error) {
        console.error("Error fetching leads:", error);
        return { data: [], total: 0 };
    }
};

// All Follow Ups fetcher:
export const fetchAllFollowupsData = async (page = 1, size = 10,fromDate = "", toDate = "", status=null, search="", assignedTo="") => {
    try {
        const params = new URLSearchParams({ page: String(page), pageSize: String(size) });
        // const res = await fetch(`${Api_Endpoints.LEADS.GET_ALL}?${params.toString()}`, { credentials: 'include' });
        const result = await getLeadsAPI(page, size, fromDate, toDate, status, search, assignedTo);
        // if (!res.ok) throw new Error('Failed to fetch leads');
        // const result = await res.json();
        const records = Array.isArray(result?.data?.pagedRecords) ? result?.data?.pagedRecords : [];
        const totalRecords = result?.data?.totalRecords > 0 ? result?.data?.totalRecords : records.length;

        const mapped = records.map((lead) => {
            const engagements = lead.leadEngagements || lead.leadEnagagements || [];
            const sorted = engagements.slice().sort((a, b) => new Date(b.lastUpdatedDate || b.assignedDate || 0) - new Date(a.lastUpdatedDate || a.assignedDate || 0));
            const latest = sorted[0] || {};
            const prev = sorted[1] || {};
            return {
                ...lead,
                leadNo: lead.leadId || (lead.id ? `Lead - ${lead.id}` : '-'),
                name: lead.name || '-',
                phone: lead.phone || lead.mobileNo || lead.whatsapp || '-',
                email: lead.email || '-',
                lastFollowUpRaw: prev.nextFollowUpDate || prev.lastUpdatedDate || null,
                nextFollowUpRaw: latest.nextFollowUpDate || latest.visitScheduledDate || null,
                status: latest.status || lead.status || '-',
                remark: latest.remarks || lead.remarks || '-',
                interest: lead.interest || '-',
                source: lead.source || '-',
                lastUpdatedAt: lead.lastUpdatedDate || '-',
            };
        });
        return { data: mapped, total: totalRecords };
    } catch (err) {
        console.error('Failed to load leads:', err);
        return { data: [], total: 0 };
    }
};


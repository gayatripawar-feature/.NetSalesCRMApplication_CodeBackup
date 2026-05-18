import { fetchLeads } from "../LeadsFollowupApi/HelperApi";
export const TAB_CONFIG = {
    AllFollowUps: (params) =>
        fetchLeads({ ...params, type: "ALL" }),
    pendingfollowup: (params) =>
        fetchLeads({ ...params, type: "PENDING" }),

    undefined: (params) =>
        fetchLeads({ ...params, type: "UNDEFINED" }),

    visit: (params) =>
        fetchLeads({ ...params, type: "VISIT_SCHEDULED" }),

    lost: (params) =>
        fetchLeads({ ...params, type: "LOST" }),
};


export const calculateLeadDays = (engagements = []) => {
    if (engagements.length < 2) return 0;
    const sorted = engagements
        .filter(e => e.assignedDate || e.lastUpdatedDate)
        .sort(
            (a, b) =>
                new Date(a.assignedDate || a.lastUpdatedDate) -
                new Date(b.assignedDate || b.lastUpdatedDate)
        );
    if (sorted.length < 2) return 0;
    const firstDate = new Date(sorted[0].assignedDate || sorted[0].lastUpdatedDate);
    const lastDate =
        new Date(sorted[sorted.length - 1].assignedDate || sorted[sorted.length - 1].lastUpdatedDate);
    const diffMs = lastDate - firstDate;
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    return diffDays;
};

export const leadTypeList = ["hot", "warm", "cold", "lost", ""];


// Converts a local date string (from datetime-local input) to UTC date string
export const toUtcDateString = (localDateStr) => {
    if (!localDateStr) return null;
    const d = new Date(localDateStr);
    const utcDate = new Date(d.getTime() - d.getTimezoneOffset() * 60000);
    return utcDate.toISOString(); // Send this to backend
};
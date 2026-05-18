// Project Display
export const fetchProjectsData = async (pageNumber = 1, pageSize = 10) => {
    const url = `${Api_Endpoints.PROJECTS.GET_ALL}?page=${pageNumber}&pageSize=${pageSize}`;
    try {
        const response = await fetch(url, { method: "GET", credentials: "include" });
        if (!response.ok) throw new Error(`Status: ${response.status}`);
        const data = await response.json();
        return { totalRecords: data.totalRecords || 0, pagedRecords: data.pagedRecords || [] };
    } catch (error) {
        console.error("ERROR in fetchProjectsData():", error);
        return { totalRecords: 0, pagedRecords: [] };
    }
};

// Firm Display
export const fetchFirmsData = async (pageNumber = 1, pageSize = 10) => {
    const url = `${Api_Endpoints.FIRMS.GET_ALL}?page=${pageNumber}&pageSize=${pageSize}`;
    try {
        const response = await fetch(url, { method: "GET", credentials: "include" });
        if (!response.ok) throw new Error(`Status: ${response.status}`);
        const data = await response.json();
        return { totalRecords: data.totalRecords || 0, pagedRecords: data.pagedRecords || [] };
    } catch (error) {
        console.error("ERROR in fetchFirmsData():", error);
        return { totalRecords: 0, pagedRecords: [] };
    }
};

// Landowner Display
export const fetchLandownerData = async (pageNumber = 1, pageSize = 10) => {
    const url = `${Api_Endpoints.LANDOWNERS.GET_ALL}?page=${pageNumber}&pageSize=${pageSize}`;
    try {
        const response = await fetch(url, { method: "GET", credentials: "include" });
        if (!response.ok) throw new Error(`Status: ${response.status}`);
        const data = await response.json();
        return { totalRecords: data.totalRecords || 0, pagedRecords: data.pagedRecords || [] };
    } catch (error) {
        console.error("ERROR in fetchLandownerData():", error);
        return { totalRecords: 0, pagedRecords: [] };
    }
};

// Flat Allotment Display
export const fetchFlatAllotmentData = async (pageNumber = 1, pageSize = 10) => {
    const url = `${Api_Endpoints.FLAT_ALLOTMENTS.GET_ALL}?page=${pageNumber}&pageSize=${pageSize}`;
    try {
        const response = await fetch(url, { method: "GET", credentials: "include" });
        if (!response.ok) throw new Error(`Status: ${response.status}`);
        const data = await response.json();
        return { totalRecords: data.totalRecords || 0, pagedRecords: data.pagedRecords || [] };
    } catch (error) {
        console.error("ERROR in fetchFlatAllotmentData():", error);
        return { totalRecords: 0, pagedRecords: [] };
    }
};

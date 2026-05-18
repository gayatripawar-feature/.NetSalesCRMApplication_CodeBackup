import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";

export const toArray = (value) =>
    Array.isArray(value)
        ? value
        : Array.isArray(value?.data)
            ? value.data
            : [];

const generatePDF = (data, config) => {
    if (!data || data.length === 0) {
        toast.info("No data available to download");
        return;
    }
    const doc = new jsPDF("landscape");
    doc.setFontSize(14);
    doc.text(config.title, 14, 15);
    config.pages.forEach((page, pageIndex) => {
        if (pageIndex > 0) {
            doc.addPage("landscape");
            doc.setFontSize(14);
            doc.text(`${config.title} (Continued)`, 14, 15);
        }
        const rows = data.map((row, index) => [
            index + 1, // S.No if needed
            ...page.fields.map((field) => row[field] || "-"),
        ]);
        autoTable(doc, {
            startY: 25,
            head: [["S.No", ...page.columns]],
            body: rows,
            styles: { fontSize: 10, cellPadding: 3 },
            headStyles: { fillColor: [128, 0, 0], textColor: [255, 255, 255] },
        });
    });
    doc.save(config.filename);
};

export const handleDownloadPDFFirm = (loans = []) => {
    const safeLoans = toArray(loans);
    const config = {
        title: "Firm Details Report",
        filename: "Firm_Display_Report.pdf",
        pages: [
            {
                columns: ["Timestamp", "Firm Name", "Address", "Firm PAN No", "Firm GST No"],
                fields: ["timestamp", "name", "address", "firmPanNo", "firmGstNo"],
            },
            {
                columns: ["Partner Name", "Age", "Occupation", "Mobile No", "Mail ID", "Residential Address"],
                fields: ["partner", "age", "occupation", "mobileNo", "mailId", "residentialAddress"],
            },
        ],
    };
    generatePDF(safeLoans, config);
};



// Project Display:
export const handleDownloadPDFProject = (loans = []) => {
    const safeLoans = toArray(loans);
    const config = {
        title: "Project Display Report",
        filename: "Project_Display_Report.pdf",
        pages: [
            {
                columns: [
                    "Timestamp", "Firm Name", "Project Name", "Project Address", "Old Survey Number",
                    "New Survey Number", "Village", "Taluka", "District"],
                fields: [
                    "timestamp", "firmName", "projectName", "projectAddress",
                    "oldSurveyNumber", "newSurveyNumber", "village", "taluka", "district"],
            },
            {
                columns: [
                    "Sanction Authority", "East", "West", "North", "South", "Latitude", "Longitude",
                    "Landmark", "Phase No", "Wing No", "Maharera No"],
                fields: [
                    "sanctionAuthority", "east", "west", "north", "south", "latitude",
                    "longitude", "landmark", "phaseNo", "wingNo", "mahareraNo"],
            },
        ],
    };
    generatePDF(safeLoans, config);
};

// Landowner Display :
export const handleDownloadPDFLandowner = (loans = []) => {
    const safeLoans = toArray(loans);
    const config = {
        title: "Landowner Display Report",
        filename: "Landowner_Display_Report.pdf",
        pages: [
            {
                columns: [
                    "Timestamp", "Project Name", "Name", "Age", "Occupation", "Mobile No", "Mail ID"],
                fields: [
                    "timestamp", "projectName", "landownerName", "age", "occupation", "mobileNo", "mailId"],
            },
            {
                columns: [
                    "Village", "Taluka", "District", "Name of Bank", "Bank Address", "Account No", "IFSC Code"],
                fields: [
                    "village", "taluka", "district", "bankName", "bankAddress", "accountNo", "ifscCode"],
            },
        ],
    };
    generatePDF(safeLoans, config);
};

// Flat Allotment :
export const handleDownloadPDFFlatAllotement = (loans = []) => {
    const safeLoans = toArray(loans);
    const config = {
        title: "Flat Allotment Display Report",
        filename: "FlatAllotment_Display_Report.pdf",
        pages: [
            {
                columns: [
                    "Timestamp", "Project Name", "Name", "Mobile No", "No. of Flats Alloted", "RERA Carpet Area", "Wing", "Flat No", "Type of Flat"],
                fields: [
                    "timestamp", "projectName", "landownerName", "mobileNo", "noOfFlatsAlloted", "reraCarpetArea", "wing",
                    "flatNo", "typeOfFlat"],
            },
        ],
    };
    generatePDF(safeLoans, config);
};


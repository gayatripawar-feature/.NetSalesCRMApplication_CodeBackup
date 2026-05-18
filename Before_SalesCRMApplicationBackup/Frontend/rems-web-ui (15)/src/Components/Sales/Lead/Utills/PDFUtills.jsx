import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";
import { formatDate } from "../../../Constants/Utils/index.jsx";
import { fetchLeadsData } from "../../Lead/API/LeadsApi.jsx";
import { getAssignedUserName } from "../../../Constants/Utils/index.jsx";
import { salesIdToNameMap } from "../../../Constants.jsx";
import * as XLSX from "xlsx";
import { createLead } from "../../Lead/API/LeadsApi.jsx";
//  Reusable PDF creator
const createPDF = (title, filename, pages) => {
    if (!pages || !pages.length) {
        toast.info("No data available to download", {
            position: "top-right",
            autoClose: 3000,
        });
        return;
    }
    const doc = new jsPDF("landscape");
    pages.forEach((page, pageIndex) => {
        if (pageIndex > 0) {
            doc.addPage("landscape");
        }
        doc.setFontSize(14);
        doc.text(
            pageIndex === 0 ? title : `${title} (Continued)`,
            14,
            15
        );
        const rows = page.data.map(row =>
            page.fields.map(f => row[f] ?? "-")
        );
        autoTable(doc, {
            startY: 25,
            head: [page.columns],
            body: rows,
            styles: { fontSize: 10, cellPadding: 3, valign: "middle" },
            headStyles: { fillColor: [128, 0, 0], textColor: 255 },
            columnStyles: page.columnStyles || {},
            tableWidth: "wrap",
            didDrawPage: () => {
                const pageCount = doc.internal.getNumberOfPages();
                const pageWidth = doc.internal.pageSize.getWidth();
                const pageHeight = doc.internal.pageSize.getHeight();
                const current = doc.internal.getCurrentPageInfo().pageNumber;
                doc.setFontSize(10);
                doc.text(
                    `Page ${current} of ${pageCount}`,
                    pageWidth / 2,
                    pageHeight - 10,
                    { align: "center" }
                );
            },
        });
    });
    doc.save(filename);
    toast.success("PDF downloaded successfully!", {
        position: "top-right",
        autoClose: 3000,
    });
};
//    Leads PDF – fetches ALL leads (not table pagination)
export const generateLeadsPDF = async () => {
    try {
        const res = await fetchLeadsData(1, 5000);
        const leads = res?.pagedRecords || [];
        if (!leads.length) {
            toast.info("No leads data to download", {
                position: "top-right",
                autoClose: 3000,
            });
            return;
        }
        const data = leads.map(lead => ({
            timestamp: formatDate(lead.lastUpdatedDate || lead.createdDate),
            assignTo: getAssignedUserName(lead, salesIdToNameMap),
            leadNo: lead.id ? `LEAD-${lead.id}` : "-",
            name: lead.name || "-",
            phone: lead.phone || lead.mobileNo || "-",
            interest: lead.interest || "-",
            email: lead.email || "-",
            source: lead.source || "-",
            address: lead.address || "-",
        }));
        createPDF("Leads Report", "Leads_Report.pdf", [
            {
                columns: ["TIMESTAMP", "ASSIGN TO", "LEAD NO", "NAME", "MOBILE / WHATSAPP", "LOOKING FOR",
                    "EMAIL", "SOURCE NAME", "LOCATION"],
                fields: ["timestamp", "assignTo", "leadNo", "name", "phone",
                    "interest", "email", "source", "address",],
                data,
                columnStyles: {
                    0: { cellWidth: 32 },
                    1: { cellWidth: 28 },
                    2: { cellWidth: 22 },
                    3: { cellWidth: 28 },
                    4: { cellWidth: 32 },
                    5: { cellWidth: 24 },
                    6: { cellWidth: 36 },
                    7: { cellWidth: 28 },
                    8: { cellWidth: 40 },
                },
            },
        ]);
    } catch (err) {
        console.error("PDF generation failed:", err);
        toast.error("Failed to download PDF");
    }
};

// Download CSV :
export const downloadSampleCSV = () => {
    const csvContent = "Name,Mobile No,Looking For,Email,Source Name,Location";
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "sample_leads_template.csv";
    link.click();
    handleMenuClose();
    toast.success("Sample CSV downloaded!", { position: "top-right", autoClose: 2000 });
};

// File Upload :
export const handleFileUpload = async ({
    e,
    inventoryData,
    setInventoryData,
    leadCounter,
    setLeadCounter,
    loadLeads,
    pageSize,
    setPage,
    setDuplicateDetails,
    setShowDuplicateModal,
}) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (evt) => {
        const arrayBuffer = evt.target.result;
        const workbook = XLSX.read(arrayBuffer, { type: "array" });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, {
            defval: "",
            raw: false,
            cellText: true,
        });
        const duplicatesFromFile = [];
        let uploadedCount = 0;
        for (let row of jsonData) {
            // Trim phone numbers and remove non-digit characters
            let phone = String(row["Mobile No"] || "").trim().replace(/[^0-9]/g, "");
            // Check if phone already exists in inventoryData
            const existingLead = inventoryData.find(
                (lead) => String(lead.phone) === phone
            );
            if (existingLead) {
                duplicatesFromFile.push({
                    id: existingLead.id || "-",
                    name: existingLead.name || "-",
                    source: existingLead.source || "-",
                    sourceDetails: existingLead.sourceDetails || "-",
                });
                continue;
            }
            // Build source details
            const sourceName = row["Source Name"] || "";
            const sourceDetails =
                sourceName === "Channel Partner"
                    ? `${row["Firm Name"] || ""}; ${row["Person Name"] || ""}; ${row["Partner Mobile"] || ""}`
                    : sourceName === "References"
                        ? row["Reference Name"] || ""
                        : sourceName === "Other"
                            ? row["Other Source"] || ""
                            : "";

            // Use timestamp from Excel if present, else current timestamp
            const timestamp = row["Timestamp"] ? row["Timestamp"] : new Date().toISOString();
            const leadData = {
                Name: row["Name"] || "",
                Phone: phone === "" ? null : Number(phone),
                Email: row["Email"] || "",
                Address: row["Location"] || "",
                Interest: row["Looking For"] || "",
                Source: sourceName,
                SourceDetails: sourceDetails,
                UpdatedBy: "System",
                LeadNo: `LEAD-${String(leadCounter + 1).padStart(2, "0")}`,
                AssignTo: "",
                Timestamp: timestamp,
                frontendTimestamp: timestamp,
            };
            try {
                const savedLead = await createLead(leadData);
                setInventoryData((prev) => [
                    { ...savedLead, Timestamp: timestamp },
                    ...prev,
                ]);
                setLeadCounter((prev) => prev + 1);
                uploadedCount++;
            } catch (err) {
                console.error("Error uploading lead:", err);
            }
        }

        // Refetch updated data
        if (uploadedCount > 0) {
            try {
                await loadLeads(0, pageSize);
                setPage(0);
                } catch (error) {
                console.error("Error refreshing data via loadLeads:", error);
            }
        }
        // Show duplicate modal if any duplicates were found
        if (duplicatesFromFile.length > 0) {
            setDuplicateDetails(duplicatesFromFile);
            setShowDuplicateModal(true);
        }
        // Toast notifications
        if (uploadedCount > 0 && duplicatesFromFile.length === 0) {
            toast.success("Excel data uploaded successfully!", {
                position: "top-right",
                autoClose: 3000,
            });
        } else if (uploadedCount > 0 && duplicatesFromFile.length > 0) {
            toast.warn(
                `Partial upload completed. ${duplicatesFromFile.length} duplicate records skipped.`,
                { position: "top-right", autoClose: 4000 }
            );
        } else {
            toast.error("Data not uploaded. Duplicate mobile numbers found.", {
                position: "top-right",
                autoClose: 4000,
            });
        }
    };

    reader.readAsArrayBuffer(file);
};

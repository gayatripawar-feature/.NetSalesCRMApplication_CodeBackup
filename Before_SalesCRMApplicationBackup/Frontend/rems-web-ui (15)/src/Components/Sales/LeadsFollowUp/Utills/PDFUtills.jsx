import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { formatDate, buildHistory, getEngagements } from "../LeadsFollowupApi/leadUtils";
import { toast } from "react-toastify";
import { STATUS_UI_MAP, salesIdToNameMap } from '../../../Constants';

const createPDF = (title, filename, pages) => {
    if (!pages || !pages.length) {
        toast.info("No data available to download", { position: "top-right", autoClose: 3000 });
        return;
    }
    const doc = new jsPDF("landscape");
    doc.setFontSize(14);
    doc.text(title, 14, 15);
    pages.forEach((page, pageIndex) => {
        if (pageIndex > 0) {
            doc.addPage("landscape");
            doc.setFontSize(14);
            doc.text(`${title} (Continued)`, 14, 15);
        }
        const rows = page.data.map(row =>
            page.fields.map((f) => {
                const value = row[f];
                if (Array.isArray(value)) {
                    // Show each history entry on its own line within the cell
                    return value.join("\n");
                }
                return value ?? "-";
            })
        );
        autoTable(doc, {
            startY: 25,
            head: [page.columns],
            body: rows,
            styles: { fontSize: 7, cellPadding: 2, valign: "middle", overflow: "linebreak" },
            headStyles: { fillColor: [124, 16, 52], textColor: 255 },
            columnStyles: page.columnStyles || {},
            tableWidth: "wrap",
        });
    });

    doc.save(filename);
    toast.success("PDF downloaded successfully!", { position: "top-right", autoClose: 3000 });
};

// --- Specific PDFs tab wise ---

export const handleDownloadPDFPending = (rows = []) => {
    const data = (rows || []).map((lead) => {
        const engagements = getEngagements(lead);
        const sorted = engagements.slice().sort(
            (a, b) =>
                new Date(b.lastUpdatedDate || b.assignedDate || b.nextFollowUpDate || b.visitScheduledDate || 0) -
                new Date(a.lastUpdatedDate || a.assignedDate || a.nextFollowUpDate || a.visitScheduledDate || 0)
        );
        const latest = sorted[0] || {};
        const previous = sorted[1] || {};
        const lastFollowUpRaw = previous?.nextFollowUpDate || previous?.lastUpdatedDate || null;
        const nextFollowUpRaw = latest?.nextFollowUpDate || latest?.visitScheduledDate || null;
        const normalizeStatusForPdf = (status) => {
            if (!status) return "-";
            const key = String(status).toUpperCase().replace(/_/g, " ").trim();
            return STATUS_UI_MAP[key] || status;
        };
        return {
            ...lead,
            leadNo: lead.id ? `Lead - ${lead.id}` : "-",
            phone: lead.phone || lead.mobileNo || "-",
            email: lead.email || "-",
            lastFollowUp: lastFollowUpRaw ? formatDate(lastFollowUpRaw) : "-",
            nextFollowUp: nextFollowUpRaw ? formatDate(nextFollowUpRaw) : "-",
            status: normalizeStatusForPdf(latest?.status || lead.status || "-"),
            remark: latest?.remarks || lead.remarks || "-",
            interest: lead.interest || "-",
            source: lead.source || "-",
        };
    });

    createPDF("Pending Follow-up Report", "Pending_Followup_Report.pdf", [
        {
            columns: [
                "LEAD NO", "NAME", "MOBILE NO", "EMAIL",
                "LAST FOLLOW UP", "NEXT FOLLOW UP", "STATUS", "REMARK",
                "LOOKING FOR?", "SOURCE NAME"
            ],
            fields: ["leadNo", "name", "phone", "email", "lastFollowUp", "nextFollowUp", "status", "remark", "interest", "source"],
            data,
            columnStyles: {
                0: { cellWidth: 20 },  // LEAD NO
                1: { cellWidth: 30 },  // NAME
                2: { cellWidth: 30 },  // MOBILE
                4: { cellWidth: 32 },  // LAST FOLLOW UP
                5: { cellWidth: 32 },  // NEXT FOLLOW UP
                6: { cellWidth: 20 },  // STATUS
                7: { cellWidth: 30 },  // REMARK
                8: { cellWidth: 20 },  // LOOKING FOR
                9: { cellWidth: 25 },  // SOURCE NAME
            }
        }
    ]);
};

export const handleDownloadPDFUndefined = (leads = []) => {
    if (!leads.length) return;

    const data = (leads || []).map((lead) => {
        const engagements = getEngagements(lead) || [];
        const statusHistory = engagements
            .filter(e => e.status)
            .map(e => `${formatDate(e.assignedDate || e.lastUpdatedDate)} - ${e.status}`);
        const remarkHistory = engagements
            .filter(e => e.remarks)
            .map(e => `${formatDate(e.assignedDate || e.lastUpdatedDate)} - ${e.remarks}`);

        return {
            ...lead,
            id: lead.id || "-",
            name: lead.name || "-",
            phone: lead.phone || lead.mobileNo || "-",
            interest: lead.interest || "-",
            email: lead.email || "-",
            source: lead.source || "-",
            // Arrays → rendered as multiple lines inside the same cell
            statusHistory,
            remarkHistory,
        };
    });

    createPDF("Undefined Report", "Undefined_Report.pdf", [
        {
            columns: [
                "STATUS HISTORY", "REMARK HISTORY", "LEAD NO", "NAME",
                "MOBILE NO / WHATSAPP NO", "YOU ARE LOOKING FOR?", "EMAIL", "SOURCE NAME"
            ],
            fields: ["statusHistory", "remarkHistory", "id", "name", "phone", "interest", "email", "source"],
            data
        }
    ]);
};

export const handleDownloadPDFVisit = (leads = []) => {
    if (!leads.length) return;

    const data = (leads || []).map((lead) => {
        const engagements = getEngagements(lead);
        const sorted = engagements.slice().sort(
            (a, b) =>
                new Date(b.lastUpdatedDate || b.assignedDate || b.nextFollowUpDate || b.visitScheduledDate || 0) -
                new Date(a.lastUpdatedDate || a.assignedDate || a.nextFollowUpDate || a.visitScheduledDate || 0)
        );
        const latest = sorted[0] || {};
        const assignedTo = latest?.assignedTo || lead.assignedTo || "";
        const assignedToName = (() => {
            if (!assignedTo) return "-";
            const match = salesIdToNameMap.find((u) => String(u.id).trim() === String(assignedTo).trim());
            return match ? match.name : assignedTo;
        })();

        return {
            ...lead,
            timestamp: formatDate(lead.lastUpdatedDate || lead.createdDate),
            phone: lead.phone || lead.mobileNo || "-",
            assignedToName,
            address: lead.address || "-",
            interest: lead.interest || "-",
            email: lead.email || "-",
            source: lead.source || "-",
        };
    });

    createPDF("Visit Scheduled Report", "VisitScheduled_Report.pdf", [
        {
            columns: [
                "TIMESTAMP", "LEAD NO.", "NAME", "MOBILE / WHATSAPP NO.",
                "LOOKING FOR?", "EMAIL", "SOURCE NAME", "LOCATION", "ASSIGN TO"
            ],
            fields: ["timestamp", "id", "name", "phone", "interest", "email", "source", "address", "assignedToName"],
            data,
            columnStyles: {
                0: { cellWidth: 40 }, // timestamp
                3: { cellWidth: 38 }, // mobile
                7: { cellWidth: 45 }  // location
            }
        }
    ]);
};

export const handleDownloadPDFLost = (leads = []) => {
    if (!leads.length) return;

    const data = (leads || []).map((lead) => {
        const engagements = getEngagements(lead);
        const sorted = engagements.slice().sort(
            (a, b) =>
                new Date(b.lastUpdatedDate || b.assignedDate || b.nextFollowUpDate || b.visitScheduledDate || 0) -
                new Date(a.lastUpdatedDate || a.assignedDate || a.nextFollowUpDate || a.visitScheduledDate || 0)
        );
        const latest = sorted[0] || {};
        const assignedTo = latest?.assignedTo || lead.assignedTo || "";
        const assignedToName = (() => {
            if (!assignedTo) return "-";
            const match = salesIdToNameMap.find((u) => String(u.id).trim() === String(assignedTo).trim());
            return match ? match.name : assignedTo;
        })();

        return {
            ...lead,
            id: lead.id || "-",
            name: lead.name || "-",
            phone: lead.phone || lead.mobileNo || "-",
            email: lead.email || "-",
            interest: lead.interest || "-",
            source: lead.source || "-",
            status: latest?.status || lead.status || "-",
            remarks: latest?.remarks || lead.remarks || "-",
            assignedToName,
            lastUpdated: formatDate(lead.lastUpdatedDate || latest?.lastUpdatedDate || latest?.assignedDate),
            lostDate: formatDate(lead.lostDate),
        };
    });

    createPDF("Lost Leads Report", "Lost_Leads_Report.pdf", [
        {
            columns: [
                "TIMESTAMP", "LEAD NO.", "NAME", "MOBILE NO.", "EMAIL", "LOOKING FOR",
                "SOURCE", "STATUS", "REMARK"

            ],
            fields: ["lastUpdatedDate", "id", "name", "phone", "email", "interest", "source", "status", "remarks"],
            data,
            columnStyles: { 7: { cellWidth: 45 }, 8: { cellWidth: 45 } }
        }
    ]);
};



export const handleDownloadPDFAllFollowUps = (leads = []) => {
    if (!Array.isArray(leads) || leads.length === 0) {
        toast.info("No data available to download", { position: "top-right", autoClose: 3000 });
        return;
    }

    const data = leads.map((lead) => {
        const engagements = getEngagements(lead);
        const sorted = engagements.slice().sort(
            (a, b) =>
                new Date(b.lastUpdatedDate || b.assignedDate || b.nextFollowUpDate || b.visitScheduledDate || 0) -
                new Date(a.lastUpdatedDate || a.assignedDate || a.nextFollowUpDate || a.visitScheduledDate || 0)
        );

        const latest = sorted[0] || {};
        const previous = sorted[1] || {};

        const lastFollowUpRaw =
            previous?.nextFollowUpDate || previous?.lastUpdatedDate || null;

        const nextFollowUpRaw =
            latest?.nextFollowUpDate || latest?.visitScheduledDate || null;

        return {
            ...lead,
            timestamp: formatDate(lead.lastUpdatedDate || lead.createdDate),
            leadNo: lead.id ? `Lead - ${lead.id}` : "-",
            phone: lead.phone || lead.mobileNo || "-",
            email: lead.email || "-",
            lastFollowUp: lastFollowUpRaw ? formatDate(lastFollowUpRaw) : "-",
            nextFollowUp: nextFollowUpRaw ? formatDate(nextFollowUpRaw) : "-",
            status: latest?.status || lead.status || "-",
            type: latest?.type || "-",
            interest: lead.interest || "-",
            source: lead.source || "-",
            remark: latest?.remarks || lead.remarks || "-",
            lastUpdated: formatDate(latest?.lastUpdatedDate || latest?.assignedDate),
        };
    });

    createPDF("All Follow Ups Report", "All_Follow_Ups_Report.pdf", [
        // -------- PAGE 1 --------
        {
            columns: [
                "TIMESTAMP", "LEAD NO.", "NAME", "MOBILE NO.", "EMAIL", "LOOKING FOR", "SOURCE"],
            fields: [
                "timestamp", "leadNo", "name", "phone", "email", "interest", "source"],
            data,
            columnStyles: {
                0: { cellWidth: 30 },
                1: { cellWidth: 25 },
                2: { cellWidth: 30 },
                3: { cellWidth: 35 },
                4: { cellWidth: 40 },
                5: { cellWidth: 30 },
                6: { cellWidth: 30 }
            }
        },

        // -------- PAGE 2 --------
        {
            columns: [
                "LEAD NO.", "LAST FOLLOW UP", "NEXT FOLLOW UP", "STATUS", "LEAD TYPE", "REMARK", "LAST UPDATED"],
            fields: [
                "leadNo", "lastFollowUp", "nextFollowUp", "status", "type", "remark", "lastUpdated"],
            data,
            columnStyles: {
                0: { cellWidth: 30 },
                1: { cellWidth: 35 },
                2: { cellWidth: 35 },
                3: { cellWidth: 25 },
                4: { cellWidth: 25 },
                5: { cellWidth: 60 },
                6: { cellWidth: 30 }
            }
        }
    ]);
};

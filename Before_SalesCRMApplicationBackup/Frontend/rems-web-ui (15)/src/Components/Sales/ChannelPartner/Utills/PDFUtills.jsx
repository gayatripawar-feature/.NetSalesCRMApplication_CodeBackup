import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";
import { getChannelPartnerFirm } from "../Api/HelperApi.jsx";


const createPDF = (title, filename, pages) => {
    if (!pages || !pages.length) {
        toast.info("No data available to download");
        return;
    }
    const doc = new jsPDF("landscape");
    pages.forEach((page, pageIndex) => {
        if (pageIndex > 0) doc.addPage("landscape");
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
            styles: {
                fontSize: 9,
                cellPadding: 3,
                valign: "middle",
                overflow: "linebreak",
            },
            headStyles: {
                fillColor: [128, 0, 0],
                textColor: 255,
                halign: "center",
            },
            columnStyles: {
                0: { cellWidth: 12, halign: "center" }, // SR NO
                1: { cellWidth: 30 }, // Firm Name
                2: { cellWidth: 25 }, // Phone
                3: { cellWidth: 39 }, // Email
                4: { cellWidth: 25 }, // Location
                5: { cellWidth: 29 }, // RERA
                6: { cellWidth: 21 }, // GST
                7: { cellWidth: 30 }, // Exec Name
                8: { cellWidth: 25 }, // Exec Phone
                9: { cellWidth: 30 }, // Exec Email
            },

            tableWidth: "wrap",
            alternateRowStyles: {
                fillColor: [245, 245, 245],
            },
        });
    });
    doc.save(filename);
    toast.success("PDF downloaded successfully!");
};


export const generateChannelPartnerPDF = async () => {
    try {
        const res = await getChannelPartnerFirm(0, 5000, "", "", "", "");
        const firms = res.data?.pagedRecords || [];
        if (!firms.length) {
            toast.info("No data available");
            return;
        }
        let srNo = 1;
        const data = [];
        firms.forEach((firm) => {
            const executives = firm.executives || [];
            // If NO executives
            if (executives.length === 0) {
                data.push({
                    srNo: srNo++,
                    firmName: firm.firmName || "-",
                    phone: firm.phone || "-",
                    email: firm.email || "-",
                    location: firm.location || "-",
                    rerano: firm.rerano || "-",
                    gstNo: firm.gstNo || "-",
                    execName: "-",
                    execPhone: "-",
                    execEmail: "-",
                });
            } else {
                // If executives exist
                executives.forEach((exec, index) => {
                    data.push({
                        srNo: index === 0 ? srNo++ : "", // only first row gets SR NO
                        firmName: index === 0 ? firm.firmName : "",
                        phone: index === 0 ? firm.phone : "",
                        email: index === 0 ? firm.email : "",
                        location: index === 0 ? firm.location : "",
                        rerano: index === 0 ? firm.rerano : "",
                        gstNo: index === 0 ? firm.gstNo : "",
                        execName: exec.executiveName || "-",
                        execPhone: exec.phone || "-",
                        execEmail: exec.email || "-",
                    });
                });
            }
        });

        createPDF("Channel Partner Report", "Channel_Partner_Report.pdf", [
            {
                columns: [
                    "SR NO",
                    "FIRM NAME",
                    "PHONE",
                    "EMAIL",
                    "LOCATION",
                    "RERA NO",
                    "GST NO",
                    "EXECUTIVE NAME",
                    "EXECUTIVE PHONE",
                    "EXECUTIVE EMAIL",
                ],
                fields: [
                    "srNo",
                    "firmName",
                    "phone",
                    "email",
                    "location",
                    "rerano",
                    "gstNo",
                    "execName",
                    "execPhone",
                    "execEmail",
                ],
                data,
            },
        ]);

    } catch (err) {
        console.error("PDF error:", err);
        toast.error("Failed to download PDF");
    }
};
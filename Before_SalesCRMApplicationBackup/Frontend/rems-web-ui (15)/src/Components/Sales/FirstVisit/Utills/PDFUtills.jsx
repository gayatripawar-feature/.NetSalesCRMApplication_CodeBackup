import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { toast } from "react-toastify";

export const pdfConfigs = {
    visits: {
        title: "All Visits Report",
        filename: "All_Visits_Report.pdf",
        pages: [
            {
                columns: ["Timestamp", "Visit No", "Lead No", "Name", "Mobile", "Whatsapp", "Email", "Address"],
                fields: ["timestamp", "id", "leadId", "name", "phone", "whatsapp", "email", "address"],
            },
            {
                columns: ["Occupation", "Company", "Looking For", "Budget", "Source Name", "Planning To Buy",],
                fields: ["occupation", "company", "interest", "budgetInLakh", "source", "intendedPurchasePeriod"],
            },
        ],
    },

    lost: {
        title: "Lost Visits Report",
        filename: "Lost_Visits_Report.pdf",
        pages: [
            {
                columns: ["Visit No", "Lead No", "Name", "Mobile No", "Email"],
                fields: ["id", "leadId", "name", "phone", "email"],
            },
            {
                columns: ["Address", "Occupation", "Company", "Looking For", "Budget", "Planning to Buy within",],
                fields: ["address", "occupation", "company", "interest", "budgetInLakh", "intendedPurchasePeriod"],
            },
        ],
    },
};

export const generatePDF = (data, config) => {
    if (!data || data.length === 0) {
        toast.info("No data available to download", {
            position: "top-right",
            autoClose: 3000,
        });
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

        const rows = data.map((row) =>
            page.fields.map((field) => row[field] || "-")
        );

        autoTable(doc, {
            startY: 25,
            head: [page.columns],
            body: rows,
            styles: { fontSize: 10, cellPadding: 3 },
            headStyles: { fillColor: [128, 0, 0], textColor: [255, 255, 255] },
            margin: { top: 20 },
        });
    });

    doc.save(config.filename);
    toast.success("PDF downloaded successfully!", {
        position: "top-right",
        autoClose: 3000,
    });
};


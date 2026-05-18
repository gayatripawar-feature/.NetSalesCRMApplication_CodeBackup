
import ExcelJS from 'exceljs';
import { toast } from "react-toastify";

// Compute weeks helper (Friday → Thursday)
export const computeWeeks = (month, year = new Date().getFullYear()) => {
    if (!month) return [];
    const monthIndex = new Date(`${month} 1, ${year}`).getMonth();
    const firstDayOfMonth = new Date(year, monthIndex, 1);
    const lastDayOfMonth = new Date(year, monthIndex + 1, 0);
    const firstFriday = new Date(firstDayOfMonth);
    while (firstFriday.getDay() !== 5) firstFriday.setDate(firstFriday.getDate() - 1);
    const weeks = [];
    let currentStart = new Date(firstFriday);
    while (currentStart <= lastDayOfMonth) {
        const currentEnd = new Date(currentStart);
        currentEnd.setDate(currentStart.getDate() + 6);
        weeks.push({
            start: new Date(currentStart),
            end: new Date(currentEnd),
            label: `Week ${weeks.length + 1} (${currentStart.getDate()}/${currentStart.getMonth() + 1} - ${currentEnd.getDate()}/${currentEnd.getMonth() + 1})`
        });
        currentStart.setDate(currentStart.getDate() + 7);
    }
    return weeks;
};

// Normalize date helper
export const normalizeDate = (ts) => {
    if (!ts) return null;
    if (typeof ts === "string" && ts.includes("/")) {
        const [day, month, year] = ts.split("/").map(Number);
        return new Date(year, month - 1, day);
    }
    const d = new Date(ts);
    if (isNaN(d)) return null;
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

// Count leads per week using a keyMapper
export const countLeadsPerWeek = (inventoryData, weeks, keyMapper) => {
    const countsMap = {};
    if (!weeks.length) return countsMap;
    inventoryData.forEach(lead => {
        const dateValue = lead.lastUpdatedDate || lead.Timestamp || lead.timestamp || lead.CreatedAt || lead.createdAt || lead.Date || lead.date;
        const date = normalizeDate(dateValue);
        if (!date || date < weeks[0].start || date > weeks[weeks.length - 1].end) return;
        const weekIndex = weeks.findIndex(w => {
            const start = new Date(w.start); start.setHours(0, 0, 0, 0);
            const end = new Date(w.end); end.setHours(23, 59, 59, 999);
            return date >= start && date <= end;
        });
        const key = keyMapper(lead);
        if (!countsMap[key]) countsMap[key] = new Array(weeks.length).fill(0);
        if (weekIndex !== -1) countsMap[key][weekIndex]++;
    });
    return countsMap;
};

// Generate Excel report
export const generateExcelReport = async (title, countsMap, weeks, filename) => {
    try {
        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet(title);
        // Title
        const titleRow = worksheet.addRow([title]);
        worksheet.mergeCells(1, 1, 1, weeks.length + 2);
        titleRow.getCell(1).font = { bold: true, size: 16, color: { argb: "FFFFFF" } };
        titleRow.getCell(1).alignment = { horizontal: "center", vertical: "middle" };
        titleRow.getCell(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "1F4E78" } };
        titleRow.height = 25;
        worksheet.addRow([]);
        // Header
        worksheet.addRow(["Name/Category", ...weeks.map(w => w.label)]);
        const headerRow = worksheet.getRow(3);
        headerRow.eachCell(cell => {
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "3C0008" } };
            cell.font = { color: { argb: "FFFFFF" }, bold: true, size: 12 };
            cell.alignment = { horizontal: "center", vertical: "middle" };
            cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
        });

        // Data rows
        Object.entries(countsMap).forEach(([key, counts]) => worksheet.addRow([key, ...counts]));

        // Total row
        const totalRowValues = ["Total"];
        for (let i = 0; i < weeks.length; i++) {
            let sum = 0;
            Object.values(countsMap).forEach(arr => sum += arr[i]);
            totalRowValues.push(sum);
        }
        const totalRow = worksheet.addRow(totalRowValues);
        totalRow.eachCell(cell => {
            cell.font = { bold: true, color: { argb: "000000" }, size: 12 };
            cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFDE21" } };
            cell.border = { top: { style: "thin" }, left: { style: "thin" }, bottom: { style: "thin" }, right: { style: "thin" } };
        });

        worksheet.columns = [{ width: 30 }, ...weeks.map(() => ({ width: 20 }))];

        // Save Excel
        const buffer = await workbook.xlsx.writeBuffer();
        const blob = new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        window.URL.revokeObjectURL(url);

        toast.success(`${title} Excel report generated successfully!`, { position: "top-right" });
    } catch (err) {
        console.error("Error generating Excel:", err);
        toast.error("Failed to generate Excel report. Check console.", { position: "top-right" });
    }
};

// ======= Source-wise Preview & Download =======

export const categoryMap = {
    "Direct Walk-in": ["direct call", "actual visit", "walk-in"],
    "Site Branding": ["hoarding", "exhibition", "pamphlet", "online portal"],
    "Channel Partner": ["channel partner"],
    "Referral Program": ["references", "referral"],
    "Digital Media": ["facebook", "instagram", "website", "print media", "radio", "google add"]
};

export const buildSourcePreview = (month, inventoryData) => {
    if (!month) return { weeks: [], table: [] };
    const weeks = computeWeeks(month);
    const counts = countLeadsPerWeek(inventoryData, weeks, lead => {
        const src = (lead.source || "").toLowerCase();
        for (const [cat, arr] of Object.entries(categoryMap)) if (arr.some(s => src.includes(s))) return cat;
        return "Unknown";
    });
    const table = Object.entries(counts).map(([category, counts]) => ({ category, counts }));
    // Add total row
    if (table.length > 0) {
        const totalCounts = new Array(weeks.length).fill(0);
        Object.values(counts).forEach(arr => arr.forEach((val, idx) => totalCounts[idx] += val));
        table.push({ category: "Total", counts: totalCounts });
    }
    return { weeks, table };
};

export const handleDownloadExcelSource = (month, inventoryData) => {
    if (!month) return;
    const weeks = computeWeeks(month);
    const counts = countLeadsPerWeek(inventoryData, weeks, lead => {
        const src = (lead.source || "").toLowerCase();
        for (const [cat, arr] of Object.entries(categoryMap)) if (arr.some(s => src.includes(s))) return cat;
        return "Unknown";
    });
    generateExcelReport(`Sourcewise Report for ${month}`, counts, weeks, `${month}_SourceWise_Report.xlsx`);
};

// ======= Salesperson-wise Preview & Download =======

export const buildSalesPreview = (month, inventoryData, salesIdToNameMap) => {
    if (!month) return { weeks: [], table: [] };
    const weeks = computeWeeks(month);
    const counts = countLeadsPerWeek(inventoryData, weeks, lead => {
        let person = lead.leadEnagagements?.[0]?.assignedTo || "Unassigned";
        const match = salesIdToNameMap.find(sp => sp.id === person || sp.name === person);
        if (match) person = match.name;
        return person;
    });
    const table = Object.entries(counts).map(([person, counts]) => ({ person, counts }));
    // Add total row
    if (table.length > 0) {
        const totalCounts = new Array(weeks.length).fill(0);
        Object.values(counts).forEach(arr => arr.forEach((val, idx) => totalCounts[idx] += val));
        table.push({ person: "Total", counts: totalCounts });
    }
    return { weeks, table };
};

export const handleDownloadSalesPersonExcel = (month, inventoryData, salesIdToNameMap) => {
    if (!month) return;
    const weeks = computeWeeks(month);
    const counts = countLeadsPerWeek(inventoryData, weeks, lead => {
        let person = lead.leadEnagagements?.[0]?.assignedTo || "Unassigned";
        const match = salesIdToNameMap.find(sp => sp.id === person || sp.name === person);
        if (match) person = match.name;
        return person;
    });
    generateExcelReport(`Salesperson-wise Report for ${month}`, counts, weeks, `${month}_SalesPersonWise_Report.xlsx`);
};

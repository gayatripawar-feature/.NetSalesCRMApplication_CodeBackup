import React from "react";
import { Dialog, DialogTitle, DialogContent, DialogActions } from "@mui/material";
import Button from '../../../Constants/Button/index.jsx';

const PreviewReport = ({
    open,
    onClose,
    selectedReportType,
    selectedMonth,
    previewData,
    handleDownloadExcelSource,
    handleDownloadSalesPersonExcel,
}) => {
    const getTitle = () => {
        if (selectedReportType === "sourcewise") return "Source Preview Report";
        if (selectedReportType === "salespersonwise") return "Salesperson Preview Report";
        return "Preview Report";
    };
    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth="md"
            fullWidth
            PaperProps={{ sx: { borderRadius: "16px", padding: 2 } }}
        >
            <DialogTitle className="dialog-title">
                {getTitle()}
            </DialogTitle>
            <DialogContent>
                {previewData?.weeks?.length ? (
                    <table className="preview-table">
                        <thead>
                            <tr>
                                <th className="table-header">
                                    {selectedReportType === "sourcewise" ? "Category" : "Sales Person"}
                                </th>
                                {previewData.weeks.map((w, idx) => (
                                    <th key={idx} className="table-header">
                                        {w.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {previewData.table.map((row, idx) => (
                                <tr key={idx}>
                                    <td>{row.category || row.person}</td>
                                    {row.counts.map((c, i) => (
                                        <td key={i}>{c}</td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                ) : (
                    <p>No data available for selected month</p>
                )}
            </DialogContent>
            <DialogActions className="dialog-actions">
                <Button
                    title="Cancel"
                    type="primary"
                    onclick={onClose}
                />
                <Button
                    title="Download"
                    type="secondary"
                    onclick={() => {
                        if (!selectedReportType || !selectedMonth) return;
                        if (selectedReportType === "sourcewise") {
                            handleDownloadExcelSource(selectedMonth);
                        } else {
                            handleDownloadSalesPersonExcel(selectedMonth);
                        }
                    }}
                />
            </DialogActions>
        </Dialog>
    );
};
export default PreviewReport;

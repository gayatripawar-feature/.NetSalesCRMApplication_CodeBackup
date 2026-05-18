import InfoModal from "../../../Constants/Modal";
import { useSession } from "../../../SessionContext";
import { formatDateTime } from "../../../Constants/Utils";

const FollowUpModal = ({ open, lead, onClose }) => {
    const { id: userId, name: userName, authenticated } = useSession() || {};
    if (!open || !lead) return null;
    const engagements =
        lead.enquiryEngagements ||
        lead.enquiryEnagagements ||
        [];
    const sorted = [...engagements].sort(
        (a, b) =>
            new Date(b.lastUpdatedDate || b.assignedDate || 0) -
            new Date(a.lastUpdatedDate || a.assignedDate || 0)
    );
    //  build historyItems locally (NO state)
    const historyItems = sorted.map((e, index) => ({
        key: e.id || index,
        status: e.status || "-",
        type: e.type || "-",
        remarks: e.remarks || "-",
        nextFollowUp: formatDateTime(e.nextFollowUpDate),
        visitScheduled: formatDateTime(e.visitScheduledDate),
        updatedOn: formatDateTime(e.lastUpdatedDate || e.assignedDate),
        updatedBy: e.updatedBy || userName || "-"
    }));

    return (
        <InfoModal
            isOpen={open}
            headerOverride
            header={
                <div className="fw-semibold">
                    {lead.name || "Visit"} – Follow-up History
                </div>
            }
            onCancel={onClose}
            cancelText="Close"
        >
            {historyItems.length === 0 ? (
                <p className="m-0">No follow-up history found.</p>
            ) : (
                <div className="followup-history-container">
                    {historyItems.map((entry) => (
                        <div
                            key={entry.key}
                            className="followup-history-item">
                            <div className="followup-history-title">
                                Status: {entry.status} | Type: {entry.type}
                            </div>
                            <div>Remarks: {entry.remarks}</div>
                            <div>Next follow-up: {entry.nextFollowUp}</div>
                            <div>Visit scheduled: {entry.visitScheduled}</div>
                            <div>
                                Updated: {entry.updatedOn} by {entry.updatedBy}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </InfoModal>
    );
};

export default FollowUpModal;

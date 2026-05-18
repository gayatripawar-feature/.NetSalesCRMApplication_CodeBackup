import InfoModal from "../../../Constants/Modal";
import { useSession } from "../../../SessionContext";
import { formatDateTime } from "../../../Constants/Utils/index";
import "../index.css";
const FollowUpModal = ({
    open,
    lead,
    onClose,
}) => {

    const { id: userId, name: userName, authenticated } = useSession() || {};

    if (!open || !lead) return null;
    const engagements =
        lead.leadEngagements || lead.leadEnagagements || [];

    // const formatDateTime = (value) =>
    //     value ? new Date(value).toLocaleString() : "-";
    const sorted = [...engagements].sort(
        (a, b) =>
            new Date(b.lastUpdatedDate || b.assignedDate || 0) -
            new Date(a.lastUpdatedDate || a.assignedDate || 0)
    );


    return (
        <InfoModal
            isOpen={open}
            headerOverride
            header={
                <div className="followup-history-title">
                    {lead.name} (Lead - {lead.id})
                </div>
            }
            onCancel={onClose}
            cancelText="Close"
        >
            {sorted.length === 0 ? (
                <p>No follow-up history found.</p>
            ) : (
                <div className="followup-history-container">
                    {sorted.map((e, i) => (
                        <div
                            key={e.id || i}
                            className="followup-history-item">
                            <b>
                                {e.status} | {e.type}
                            </b>
                            <div>Remarks: {e.remarks || "-"}</div>
                            <div>Next follow-up: {formatDateTime(e.nextFollowUpDate)}</div>
                            <div>Visit scheduled: {formatDateTime(e.visitScheduledDate)}</div>
                            <div>
                                Updated: {formatDateTime(e.lastUpdatedDate || e.assignedDate)} by {userName}
                            </div>


                        </div>
                    ))}
                </div>
            )}
        </InfoModal>
    );
};

export default FollowUpModal;


import "./CSS/FollowupCard.css";

const FollowupCard = ({ data }) => {
  return (
    <div className="followup-card">
      <h3>Follow-ups Performance</h3>

      <div className="followup-row">
        <div className="total">
          <p>Total</p>
          <h2>{data?.total ?? 0}</h2>
        </div>

        <div className="completed">
          <p>Completed</p>
          <h2>{data?.completed ?? 0}</h2>
        </div>

        <div className="pending">
          <p>Pending</p>
          <h2>{data?.pending ?? 0}</h2>
        </div>
      </div>
    </div>
  );
};

export default FollowupCard;
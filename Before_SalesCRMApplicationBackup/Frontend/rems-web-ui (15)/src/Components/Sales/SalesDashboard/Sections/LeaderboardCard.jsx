import "./CSS/LeaderboardCard.css";

const LeaderboardCard = ({ data }) => {
  if (!data) return null;

  return (
    <div className="rank-card">
      <h3 className="rank-heading">🏆 Your Rank</h3>

      <h1 className="data-heading">
        #{data.rank}
      </h1>

      <p className="data-booking">
        Bookings: <strong>{data.bookings}</strong>
      </p>
    </div>
  );
};

export default LeaderboardCard;
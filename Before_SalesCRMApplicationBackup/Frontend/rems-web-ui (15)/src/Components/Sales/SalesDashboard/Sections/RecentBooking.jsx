import "./CSS/RecentBooking.css";
import {formatDate} from "../../../Constants/Utils/index";

const RecentBooking = ({ data = [] }) => {
  return (
    <div className="recent-booking">
      <h3 id="rec-book">Recent Bookings</h3>

      <table>
        <thead>
          <tr>
            <th>Booking Id</th>
            <th>Customer</th>
            <th>Source</th>
            <th>Date & Time</th>
          </tr>
        </thead>

        <tbody>
            {data.map((item) => (
                <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.customer}</td>
                <td>{item.source}</td>
                <td>{formatDate(item.date)}</td>
                </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
};

export default RecentBooking;
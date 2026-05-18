import {
  FunnelChart,
  Funnel,
  Tooltip,
  LabelList,
  ResponsiveContainer,
  Cell,
} from "recharts";
import "./CSS/FunnelCard.css";
import {COLORS} from "../../../Constants";

const FunnelCard = ({ data }) => {
    const { leads, visits, bookings, leadToVisitPct, visitToBookingPct } = data;

    // Transform data for recharts
    const chartData = [
                    { name: "Leads", value: leads || 0.0001, label: `${leads} (100%)` },
                    { name: "Visits", value: visits || 0.0001, label: `${visits} (${leadToVisitPct}%)` },
                    { name: "Bookings", value: bookings || 0.0001, label: `${bookings} (${visitToBookingPct}%)` }
    ];

  return (
    <div className="funnel-card">
      <h3 className="chart-title">Sales Funnel</h3>

    <div className="funnel-chart-wrapper">
      <ResponsiveContainer width="100%" height={400}>
        <FunnelChart>
          <Tooltip
            contentStyle={{
              background: "#1f2937",
              border: "none",
              borderRadius: "8px",
              color: "#fff",
            }}
          />

          <Funnel
            dataKey="value"
            data={chartData}
            isAnimationActive
          >
            {chartData.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS[index]} />
            ))}

            {/* Label inside funnel */}
            <LabelList
              position="center"
              fill="#fff"
              stroke="none"
              dataKey="label"
            />

            {/* Value + % */}
            <LabelList
              position="right"
              fill="#000000"
              stroke="none"
              formatter={(value, entry) => {
                if (!entry) return value;  // 🔥 prevent crash
                return `${value} (${entry.pct || ""})`;
                }}
            />
          </Funnel>
        </FunnelChart>
      </ResponsiveContainer>
    </div>
    </div>
  );
};

export default FunnelCard;
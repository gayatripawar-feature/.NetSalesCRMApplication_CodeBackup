import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import "./CSS/ProgressBreakdown.css";

const ProgressBreakdown = ({ data }) => {
    const { leads, visits, bookings, leadToVisitPct, visitToBookingPct } = data;

    const chartData = [
        {
        name: "Leads",
        total: leads,
        value: leads,
        pct: 100,
        },
        {
        name: "Visits",
        total: leads,
        value: visits,
        pct: leadToVisitPct,
        },
        {
        name: "Bookings",
        total: leads,
        value: bookings,
        pct: visitToBookingPct,
        },
    ];

  return (
    <div style={{ width: "100%", height: 350 }}>
      <h2 className="progress-record-title">Progress Record</h2>
    <ResponsiveContainer width="100%" height={220}>
      <BarChart layout="vertical" data={chartData} barCategoryGap={20}>
        <YAxis type="category" dataKey="name" width={80} />
        <XAxis type="number" hide />
        <Tooltip />

        {/* Actual progress */}
        <Bar
          dataKey="value"
          fill="#3b82f6"
          barSize={18}
          radius={[10, 10, 10, 10]}
        >
          {/* ✅ Labels inside bar */}
          <LabelList
            dataKey="value"
            position="right"
            formatter={(value, entry) =>
              `${value}`
            }
            style={{ fill: "#000", fontSize: 12 }}
          />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
    </div>
  );
};

export default ProgressBreakdown;
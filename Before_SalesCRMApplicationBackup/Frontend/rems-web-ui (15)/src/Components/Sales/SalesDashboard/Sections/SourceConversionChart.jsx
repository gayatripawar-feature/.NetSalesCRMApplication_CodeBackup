import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ResponsiveContainer,
  LabelList
} from "recharts";

const SourceConversionChart = ({ data = [] }) => {

  // ✅ Normalize + merge duplicate sources
  const chartData = useMemo(() => {
    const merged = {};

    data.forEach((item) => {
      const key = item.source?.toLowerCase().replace(/_/g, " ").trim();

      if (!merged[key]) {
        merged[key] = {
          source: key,
          leads: 0,
          visits: 0,
          bookings: 0
        };
      }

      merged[key].leads += item.leads || 0;
      merged[key].visits += item.visits || 0;
      merged[key].bookings += item.bookings || 0;
    });

    return Object.values(merged).map((item) => ({
      ...item,
      source: item.source.replace(/\b\w/g, (c) => c.toUpperCase()), // capitalize
      conversion: item.leads
        ? ((item.bookings / item.leads) * 100).toFixed(1)
        : 0
    }));
  }, [data]);

  // ✅ Custom Tooltip
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const d = payload[0].payload;

      return (
        <div
          style={{
            background: "#fff",
            border: "1px solid #ddd",
            padding: "10px",
            borderRadius: "8px"
          }}
        >
          <strong>{d.source}</strong>
          <div>Leads: {d.leads}</div>
          <div>Visits: {d.visits}</div>
          <div>Bookings: {d.bookings}</div>
          <div>Conversion: {d.conversion}%</div>
        </div>
      );
    }
    return null;
  };

  return (
    <div style={{ width: "100%", height: 350 }}>
      <h3>Source Conversion </h3>
      <ResponsiveContainer>
        <BarChart
          data={chartData}
          layout="vertical"
          margin={{ top: 10, right: 30, left: 20, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" />

          <XAxis type="number" />
          <YAxis
            dataKey="source"
            type="category"
            width={120}
          />

          <Tooltip content={<CustomTooltip />} />

          <Bar
            dataKey="leads"
            barSize={25}   // ✅ thicker bars
            radius={[0, 6, 6, 0]}
          >
            {/* ✅ Show values on bar */}
            <LabelList
              dataKey="leads"
              position="right"
              formatter={(value) => `${value}`}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SourceConversionChart;
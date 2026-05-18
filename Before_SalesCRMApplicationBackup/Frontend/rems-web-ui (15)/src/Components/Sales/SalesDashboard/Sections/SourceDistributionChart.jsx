import React, { useMemo } from "react";
import {
  PieChart,
  Pie,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from "recharts";
import { COLORS_PIE_CHART } from "../../../Constants";

const SourceDistributionChart = ({ data = [] }) => {

    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
        const d = payload[0].payload;  

        return (
            <div
            style={{
                background: "#fff",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "8px"
            }}
            >
            <strong>{d.name}</strong>
            <div>Count: {d.value}</div>
            <div>Share: {d.percentage}%</div>
            </div>
        );
        }
        return null;
    };

  return (
    <div style={{ width: "100%", height: 320 }}>
        <h3>Lead Source Distribution</h3>
      <ResponsiveContainer>
        <PieChart>
          <Tooltip content={<CustomTooltip />} />
          <Legend />

          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            innerRadius={70}   // ✅ donut style
            outerRadius={100}
            paddingAngle={3}
            label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={COLORS_PIE_CHART[index % COLORS_PIE_CHART.length]} />
            ))}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SourceDistributionChart;
import { useState } from "react";
import { Box, Typography } from "@mui/material";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from "recharts";
import SourceMetrics from "./SourceMetrics";
import InputFormCreator from "../../../Constants/InputFormCreator";
const SourceBase = ({ data, COLORS }) => {
    const [selectedSource, setSelectedSource] = useState("");
    const sourceList = [
        "Actual Site",
        "Hoarding",
        "Facebook",
        "Instagram",
        "Website",
        "Print Media",
        "Radio",
        "Google Ad",
        "Exhibition",
        "Online Portal",
        "Direct Call",
        "Pamphlet",
        "Channel Partner",
    ];
    const sourceSelectConfig = {
        input: [
            {
                type: "dropdown",
                label: "Select Source",
                name: "source",
                list: sourceList,
                defaultActive: (() => {
                    const idx = sourceList.findIndex(v => v === selectedSource);
                    return idx >= 0 ? idx : undefined;
                })(),
                onChange: (val) => {
                    const value =
                        typeof val === "object" && val?.value !== undefined
                            ? val.value
                            : val;
                    setSelectedSource(String(value));
                },
                required: "*",
            },
        ],
        button: [],
    };
    return (
        <Box>
            <Typography className="source-title">
                Source Base Report
            </Typography>
            <Box className="source-filter">
                <InputFormCreator form={sourceSelectConfig} />
            </Box>
            <Box className="source-content">
                <Box width="50%">
                    <Typography className="chart-heading">
                        Lead Distribution Overview
                    </Typography>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={data} dataKey="value" nameKey="name" outerRadius={100}>
                                {data.map((_, i) => (
                                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                </Box>
                <Box width="50%">
                    <SourceMetrics />
                </Box>
            </Box>
        </Box>
    );
};
export default SourceBase;

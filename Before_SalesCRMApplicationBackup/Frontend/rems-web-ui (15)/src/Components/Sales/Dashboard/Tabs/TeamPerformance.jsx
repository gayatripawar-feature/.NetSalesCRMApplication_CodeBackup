import React, { useState } from "react";
import { Box, Typography } from "@mui/material";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from "recharts";
import GridPagination from "../../../Constants/GridPagination/index.jsx";
import InputFormCreator from "../../../Constants/InputFormCreator";
const TeamPerformance = ({ teamData = [], pieData = [], barData = [], COLORS = [] }) => {
    const [selectedEmployee, setSelectedEmployee] = useState("");
    const columnDefs = [
        { headerName: "SALES PERSON", field: "salesPerson", width: 180 },
        { headerName: "TOTAL LEAD ASSIGNED", field: "totalLeadAssigned", width: 160 },
        { headerName: "VISIT ASSIGNED", field: "visitAssigned", width: 140 },
        { headerName: "LOST", field: "lost", width: 100 },
        { headerName: "HOT", field: "hot", width: 100 },
        { headerName: "WARM", field: "warm", width: 100 },
        { headerName: "COLD", field: "cold", width: 100 },
        { headerName: "UNDEFINED", field: "undefined", width: 120 },
    ];
    const total = teamData.length;
    const employeeList = ["Shubham Taware", "Ashwini Khot", "Amol Pawar", "Sachin Awale"];
    const employeeSelectConfig = {
        input: [
            {
                type: "dropdown",
                label: "Select Employee",
                name: "selectedEmployee",
                list: employeeList,
                defaultActive: employeeList.findIndex(v => v === selectedEmployee),
                onChange: (val) => setSelectedEmployee(String(val)),
            },
        ],
        button: [],
    };
    return (
        <Box>
            {/* Employee Selection Dropdown */}
            <Box className="employee-filter">
                <InputFormCreator form={employeeSelectConfig} />
            </Box>
            {/* Pie and Bar Charts */}
            <Box className="charts-wrapper">
                <Box className="chart-card">
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" outerRadius={80} label>
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                                ))}
                            </Pie>
                            <Tooltip />
                            <Legend layout="horizontal" verticalAlign="bottom" align="center" />
                            <text x="50%" y="10%" textAnchor="middle" fontSize={16} fontWeight="bold">
                                Average Lead Status Distribution
                            </text>
                        </PieChart>
                    </ResponsiveContainer>
                </Box>
                <Box className="chart-card">
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={barData}>
                            <text x="50%" y="10%" textAnchor="middle" fontSize={16} fontWeight="bold">
                                Total Lead Metrics Overview
                            </text>
                            <XAxis dataKey="name" />
                            <YAxis
                                domain={[0, 35]}
                                tickInterval={5}
                                label={{ value: "Total Count", angle: -90, position: "insideLeft" }}
                                ticks={[0, 5, 10, 15, 20, 25, 30, 35]}
                            />
                            <Tooltip />
                            <Bar dataKey="count">
                                {barData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.color} />
                                ))}
                            </Bar>
                        </BarChart>
                    </ResponsiveContainer>
                </Box>
            </Box>

            {/* Sales Person Performance Table */}
            <Box className="table-card">
                <Typography variant="h6" gutterBottom>
                    Sales Person Performance
                </Typography>
                <div className="table-wrapper">
                    <GridPagination
                        columnDefs={columnDefs}
                        rowData={teamData}
                        pageSize={5}
                        totalItems={total}
                        isLoading={false}
                    />
                </div>
            </Box>
        </Box>
    );
};
export default TeamPerformance;

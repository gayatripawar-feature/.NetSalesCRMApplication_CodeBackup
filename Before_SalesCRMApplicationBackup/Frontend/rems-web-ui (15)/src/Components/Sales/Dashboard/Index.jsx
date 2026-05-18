import { useState } from "react";
import { Box, Typography, Select, MenuItem } from "@mui/material";
import { FaChartLine, FaUsers, FaChartPie, FaMapMarkerAlt } from "react-icons/fa";
import LeadConversion from "./Tabs/LeadConversion";
import TeamPerformanceTab from "./Tabs/TeamPerformance";
import SourceBase from "./Tabs/SourceBase";
import './Index.css';
const SalesDashboard = () => {
    const [selectedTab, setSelectedTab] = useState("Lead Conversion");
    const allData = {
        today: [
            { label: "Tower A", value: 2 },
            { label: "Tower B", value: 5 },
        ],
        last7Days: [
            { label: "Tower A", value: 8 },
            { label: "Tower B", value: 15 },
        ],
        last30Days: [
            { label: "Tower A", value: 20 },
            { label: "Tower B", value: 30 },
        ],
        thisMonth: [
            { label: "Tower A", value: 25 },
            { label: "Tower B", value: 40 },
        ],
    };
    const [filteredChartData, setFilteredChartData] = useState(allData.today);
    const buttons = [
        { label: "Lead Conversion", icon: <FaChartLine size={20} />, bgColor: "#ff5733" },
        { label: "Team Performance", icon: <FaUsers size={20} />, bgColor: "#3498db" },
        { label: "Source Base Report", icon: <FaChartPie size={20} />, bgColor: "#f1c40f" },
        { label: "Visit Tracker", icon: <FaMapMarkerAlt size={20} />, bgColor: "#2ecc71" },
    ];
    const teamData = [{}];
    const pieData = [
        { name: "Hot", value: 25 },
        { name: "Warm", value: 35 },
        { name: "Cold", value: 20 },
        { name: "Lost", value: 15 },
        { name: "Undefined", value: 5 }
    ];
    const COLORS = ["#e74c3c", "#f1c40f", "#3498db", "#2ecc71", "#95a5a6"];
    const data = [
        { name: "Total Lead Assigned", value: 400 },
        { name: "Visit Assigned", value: 300 },
        { name: "Visit Postponed", value: 200 },
        { name: "Visit Cancelled", value: 150 },
        { name: "Re-scheduled", value: 180 },
        { name: "Visit Done", value: 320 },
        { name: "Lead to Actual Visit", value: 280 },
        { name: "Total Visits", value: 500 },
        { name: "Lost", value: 120 },
        { name: "Hot", value: 100 },
        { name: "Warm", value: 140 },
        { name: "Cold", value: 160 },
        { name: "Undefined", value: 80 },
    ];
    const barData = [
        { name: "Total Leads", count: 33, color: COLORS[0] },
        { name: "Visits", count: 18, color: COLORS[1] },
        { name: "Lost", count: 6, color: COLORS[2] },
        { name: "Hot", count: 5, color: COLORS[3] },
        { name: "Warm", count: 9, color: COLORS[4] },
        { name: "Cold", count: 8, color: COLORS[5] },
        { name: "Undefined", count: 6, color: COLORS[6] },
    ];
    return (
        <div>
            <div className="tabs-container">
                {buttons.map((btn, index) => (
                    <div
                        key={index}
                        className={selectedTab === btn.label ? "tabs-clicked" : "tabs"}
                        onClick={() => setSelectedTab(btn.label)}
                        tabIndex={0}
                    >
                        {btn.icon && <span className="dashboard-tab-icon">{btn.icon}</span>}
                        {btn.label}
                    </div>
                ))}
            </div>
            <Box
                mt={3}
                className="dashboard-tab-content"
            >
                {selectedTab === "Lead Conversion" && (
                    <LeadConversion chartData={filteredChartData} />
                )}
                {selectedTab === "Team Performance" && (
                    <TeamPerformanceTab
                        teamData={teamData}
                        pieData={pieData}
                        barData={barData}
                        COLORS={COLORS}
                    />
                )}
                {selectedTab === "Source Base Report" && (
                    <SourceBase
                        data={data}
                        COLORS={COLORS}
                    />
                )}
                {selectedTab === "Visit Tracker" && <Typography></Typography>}
            </Box>
        </div>
    );
};
export default SalesDashboard;


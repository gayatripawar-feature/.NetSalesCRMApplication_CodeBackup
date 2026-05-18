import { useState, useEffect } from "react";
import { Box } from "@mui/material";
import Button from "../../../Constants/Button/index.jsx";
import TimeSeriesChart from "./TimeSerieschart";
import InputFormCreator from "../../../Constants/InputFormCreator";
const LeadConversion = ({ chartData }) => {
    const [startDate, setStartDate] = useState(null);
    const [endDate, setEndDate] = useState(null);
    const [dateFilter, setDateFilter] = useState("thisMonth");
    const [filteredChartData, setFilteredChartData] = useState([]);
    const handleFilter = () => {
        console.log("Filtering from:", startDate, "to", endDate);
    };
    const handleReset = () => {
        setStartDate(null);
        setEndDate(null);
        setDateFilter("thisMonth");
    };
    useEffect(() => {
        if (!Array.isArray(chartData)) {
            setFilteredChartData([]);
            return;
        }
        let filteredData = [];
        const today = new Date();
        //  If Start Date and End Date are selected, use them
        if (startDate && endDate) {
            const start = new Date(startDate);
            const end = new Date(endDate);
            filteredData = chartData.filter(item => {
                if (!item?.date) return false;
                const itemDate = new Date(item.date.split("/").reverse().join("-"));
                return itemDate >= start && itemDate <= end;
            });
        }
        //  Otherwise use quick filters
        else {
            if (dateFilter === "today") {
                const todayStr = today.toLocaleDateString("en-GB");
                filteredData = chartData.filter(item => item?.date === todayStr);
            } else if (dateFilter === "last7Days") {
                const d = new Date();
                d.setDate(today.getDate() - 7);
                filteredData = chartData.filter(item => {
                    if (!item?.date) return false;
                    const itemDate = new Date(item.date.split("/").reverse().join("-"));
                    return itemDate >= d;
                });
            } else if (dateFilter === "thisMonth") {
                const month = today.getMonth();
                const year = today.getFullYear();
                filteredData = chartData.filter(item => {
                    if (!item?.date) return false;
                    const itemDate = new Date(item.date.split("/").reverse().join("-"));
                    return itemDate.getMonth() === month && itemDate.getFullYear() === year;
                });
            }
        }
        setFilteredChartData(filteredData);
    }, [startDate, endDate, dateFilter, chartData]);

    // Form configuration
    const formConfig = {
        input: [
            {
                type: "date",
                label: "Start Date",
                name: "startDate",
                value: startDate,
                onChange: (date) => setStartDate(date),
                minDate: null,
                errorMsg: "",
            },
            {
                type: "date",
                label: "End Date",
                name: "endDate",
                value: endDate,
                onChange: (date) => setEndDate(date),
                minDate: startDate,
                errorMsg: "",
            },
        ],
        button: [],
    };
    return (
        <Box>
            <Box
                mb={3}
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                flexWrap="wrap"
            >
                <Box
                    display="flex"
                    alignItems="center"
                    gap={2}
                    className="lead-conversion-date-filter"
                >
                    <InputFormCreator form={formConfig} />
                    <Button
                        type="secondary"
                        title="Filter"
                        onClick={handleFilter}
                    />
                    <Button
                        type="secondary"
                        title="Reset"
                        onClick={handleReset}
                    />
                </Box>
                <Box
                    display="flex"
                    alignItems="center"
                    gap={1}
                    flexWrap="wrap"
                    className="lead-conversion-quick-filters"
                >
                    <Button
                        title="Today"
                        type={dateFilter === "today" ? "secondary" : "primary"}
                        onclick={() => setDateFilter("today")}
                    />
                    <Button
                        title="Last 7 Days"
                        type={dateFilter === "last7Days" ? "secondary" : "primary"}
                        onclick={() => setDateFilter("last7Days")}
                    />
                    <Button
                        title="This Month"
                        type={dateFilter === "thisMonth" ? "secondary" : "primary"}
                        onclick={() => setDateFilter("thisMonth")}
                    />
                </Box>
            </Box>
            {/* Chart */}
            <Box mt={5}>
                <TimeSeriesChart data={filteredChartData} />
            </Box>
        </Box>
    );
};

export default LeadConversion;

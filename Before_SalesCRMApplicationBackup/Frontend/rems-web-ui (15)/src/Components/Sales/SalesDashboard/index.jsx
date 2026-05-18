import { useState, useEffect, useMemo } from "react";
import { Box, Grid2, Typography } from "@mui/material";
import { useDispatch, useSelector } from "react-redux";

import {fetchDashboardSummary} from "./dashboardSlice";
import { SessionContext } from "../../SessionContext";
import { useContext } from "react";
import {MapDashboardData} from "./Mapper/MapDashboardData";
import "./Sections/CSS/DashboardLayout.css";

//sections
import DashboardFilters from "./Sections/DashboardFilters";
import KpiCard from "./Sections/KpiCard";
import LeadTemperatureCards from "./Sections/LeadTemperatureCards";
import FunnelCard from "./Sections/FunnelCard";
import TrendChart from "./Sections/TrendChart";
import ProgressBreakdown from "./Sections/ProgressBreakdown";
import SourceConversionChart from "./Sections/SourceConversionChart";
import SourceDistributionChart from "./Sections/SourceDistributionChart";
import LeaderboardCard from "./Sections/LeaderboardCard";
import FollowupCard from "./Sections/FollowupCard";
import RecentBooking from "./Sections/RecentBooking";

const SalesAnalyticsDashboard = () => {
    const dispatch = useDispatch();
    const session = useContext(SessionContext);
    const [filters, setFilters] = useState({
        startDate: "",
        endDate: "",
        assignedTo: session.id,
        source: "",
        trendType: ""
    });   
    
    useEffect(() => {
        dispatch(fetchDashboardSummary(filters));
    }, [dispatch]);

    const dashboardState = useSelector((state) => state.dashboard);
    console.log("data in index.jsx =", dashboardState);
    //const dashboardLoading = useSelector(dashboardLoading(state));
    
    // Map API → UI data
    const mapped = useMemo(() => {
        return MapDashboardData(dashboardState.data);
    }, [dashboardState.data]);
    console.log("mapped =", mapped);

    // Loading state
    // if (loading) {
    //     return <Typography>Loading dashboard...</Typography>;
    // }

    return (
    <Box p={1}>
        
        <h3>Sales Analytics Dashboard</h3>
        <DashboardFilters
            onApply={(filters) => dispatch(fetchDashboardSummary(filters))}
            onReset={(filters) => dispatch(fetchDashboardSummary(filters))}
            sessionId={session.id}
        />

        {/* KPI Section */}
        <div className="dashboard-row">
            <LeaderboardCard data={mapped.leaderboard?.[0]} />
            <KpiCard data={mapped.kpis} />                
        </div>

        {/* 🔷 Lead Temperature + Funnel */}
        <Box mt={3}>
            <LeadTemperatureCards data={mapped.leadTemp} />
        </Box>
        
        <div className="dashboard-row">
            <FunnelCard data={mapped.funnel} />        
            <TrendChart data={mapped.trend} />
        </div>

        <div className="dashboard-row">
            <ProgressBreakdown data={mapped.salesPersonConversion} />
            <SourceConversionChart data={mapped.sourceTable} />
        </div>

        <div className="dashboard-row">
            <SourceDistributionChart data={mapped.sourceDistribution} />
            <FollowupCard data={mapped.followup} />
        </div>

        <div className="dashboard-row">
            <RecentBooking data={mapped.recentBookings} />
        </div>
    </Box>
  );
};

export default SalesAnalyticsDashboard;
export const MapDashboardData = (data) => {
  if (!data) return {};

  // Normalize source (fix WALK_IN issue)
  const normalizeSource = (src) =>
    src?.toLowerCase().replace(/_/g, " ").trim();

  return {
    // KPI Cards
    kpis: {
      totalLeads: data.salesKpi?.totalLeads || 0,
      visits: data.salesKpi?.totalVisits || 0,
      bookings: data.salesKpi?.totalBookings || 0,
      lost: data.salesKpi?.lostLeads || 0, // fallback
    },

    // Lead Temperature
    leadTemp: [
      { name: "Hot", value: data.leadTemperature?.hot || 0 },
      { name: "Warm", value: data.leadTemperature?.warm || 0 },
      { name: "Cold", value: data.leadTemperature?.cold || 0 },
      { name: "Lost", value: data.leadTemperature?.lost || 0 },
      { name: "Undefined", value: data.leadTemperature?.undefined || 0 },
    ],

    // Funnel
    funnel: {
      leads: data.funnel?.leads || 0,
      visits: data.funnel?.visits || 0,
      bookings: data.funnel?.bookings || 0,
      leadToVisitPct: data.funnel?.leadToVisitPct || 0,
      visitToBookingPct: data.funnel?.visitToBookingPct || 0,
    },

    salesPersonConversion : {
      leads : data?.salesPersonConversion?.[0]?.leads || 0,
      visits : data?.salesPersonConversion?.[0]?.visits || 0,
      bookings : data?.salesPersonConversion?.[0]?.bookings || 0,
      leadToVisitPct : data?.salesPersonConversion?.[0]?.leadToVisitPct || 0,
      visitToBookingPct: data?.salesPersonConversion?.[0]?.visitToBookingPct || 0
    },

    // Trend (for chart)
    trend: (data.trend || []).map((item) => ({
      date: item.dayName, // Mon, Tue
      leads: item.leadsCreated || 0,
    })),

    // Source Distribution (Pie)
    sourceDistribution: (data.sourceDistribution || []).map((item) => ({
      name: normalizeSource(item.source),
      value: item.count,
      percentage: item.percentage
    })),

    // Source Table
    sourceTable: (data.sourceConversion || []).map((item) => {
      const leads = item.leads || 0;
      const visits = item.visits || 0;
      const bookings = item.bookings || 0;

      return {
        source: normalizeSource(item.source),
        leads,
        visits,
        bookings,
        leadToVisitPct: leads ? ((visits / leads) * 100).toFixed(1) : 0,
        visitToBookingPct: visits ? ((bookings / visits) * 100).toFixed(1) : 0,
      };
    }),

    //leader board
    leaderboard: (data.leaderboard || []).map((item) => ({
      rank: item.rank,
      salesPerson: item.salesPerson,
      bookings: item.bookings
    })),

    // Follow-up
    followup: data.followup || {},

    // Recent Bookings
    recentBookings: (data.recentBooking || []).map((item) => ({
      id: item.bookingId,
      customer: item.customer,
      source: normalizeSource(item.source),
      date: item.bookingDate,
    })),
  };
};
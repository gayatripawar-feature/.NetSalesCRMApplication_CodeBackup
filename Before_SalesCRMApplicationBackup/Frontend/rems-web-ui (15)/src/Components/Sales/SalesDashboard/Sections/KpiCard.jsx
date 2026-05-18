import "./CSS/KpiCard.css";

const KpiCard = ({ data = {} }) => {
  const {
    visits = 0,
    totalLeads = 0,
    bookings = 0,
    lost = 0,
  } = data;

  const cards = [    
    {
      title: "Total Leads",
      value: totalLeads,
      className: "leads"
    },
    {
      title: "Total Visits",
      value: visits,
      className: "visits"
    },
    {
      title: "Bookings",
      value: bookings,
      className: "bookings"      
    },
    {
      title: "Lost Leads",
      value: lost,
      className: "lost"
    },
  ];

  return (
     <div className="kpi-container">
      {cards.map((card, index) => (
        <div key={index} className={`kpi-card ${card.className}`}>
          <p className="kpi-title">{card.title}</p>
          <h2 className="kpi-value">{card.value}</h2>
        </div>
      ))}
    </div>
  );
};

export default KpiCard;
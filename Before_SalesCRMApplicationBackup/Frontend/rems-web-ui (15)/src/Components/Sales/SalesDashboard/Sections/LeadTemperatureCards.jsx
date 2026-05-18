import { Flame, Thermometer, Snowflake, Ban, HelpCircle } from "lucide-react";
import "./CSS/LeadTemperatureCards.css";

const getIcon = (name) => {
  switch (name) {
    case "Hot":
      return <Flame className="icon hot" />;
    case "Warm":
      return <Thermometer className="icon warm" />;
    case "Cold":
      return <Snowflake className="icon cold" />;
    case "Lost":
      return <Ban className="icon lost" />;
    default:
      return <HelpCircle className="icon undefined" />;
  }
};

const LeadTemperatureCards = ({ data }) => {
  return (
    <div className="card-container">
      {data.map((item, index) => (
        <div key={index} className={`card ${item.name.toLowerCase()}`}>
            <div className="card-header">
                {getIcon(item.name)}
            <h3>{item.name} Leads</h3>
          </div>
          <p>{item.value}</p>
        </div>
      ))}
    </div>
  );
};

export default LeadTemperatureCards;
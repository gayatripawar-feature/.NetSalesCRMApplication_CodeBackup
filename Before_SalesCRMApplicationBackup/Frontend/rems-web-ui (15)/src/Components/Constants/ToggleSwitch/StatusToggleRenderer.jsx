// StatusToggleRenderer.jsx
import React, { useState, useEffect } from "react";
import "./StatusToggleRenderer.css"; // we’ll add CSS for the switch

const StatusToggleRenderer = ({ value, data, onToggle }) => {
  const [active, setActive] = useState(value);

  useEffect(() => {
    setActive(value); // keep in sync if table refreshes
  }, [value]);

  const handleChange = () => {
    const newStatus = !active;
    setActive(newStatus);
    onToggle(data, newStatus); // send data and new status to parent
  };

  return (
    <label className="switch">
      <input type="checkbox" checked={active} onChange={handleChange} />
      <span className="slider round"></span>
    </label>
  );
};

export default StatusToggleRenderer;
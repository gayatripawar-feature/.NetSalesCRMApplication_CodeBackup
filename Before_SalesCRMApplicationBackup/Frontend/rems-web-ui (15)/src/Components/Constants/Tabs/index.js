import React from "react";
import { v4 as uuidv4 } from "uuid";
import "./index.css";

const Tabs = ({ data, activeTab, setActiveTab }) => {
  // Defensive: ensure activeTab is a valid index and tab has a component
  let tabBody = null;
  if (Array.isArray(data) && data.length > 0 && data[activeTab] && "component" in data[activeTab]) {
    tabBody = data[activeTab]["component"];
  } else if (Array.isArray(data) && data.length > 0 && "component" in data[0]) {
    tabBody = data[0]["component"];
  }
  return (
    <div className="app-tab-container">
      <div className="app-tab-header">
        {data.map((tab, index) => (
          <div
            key={uuidv4()}
            className={`app-tab-header-item${index === activeTab ? " app-tab-header-active" : ""}${
              tab.disabled ? " app-tab-header-disabled" : ""
            }`}
            onClick={(e) => {
              if (!tab.disabled) {
                setActiveTab(index);
              }
            }}
          >
            {tab.header}
          </div>
        ))}
      </div>
      <div className="app-tab-body-container" style={{padding:12}}>
        {tabBody}
      </div>
    </div>
  );
};

export default Tabs;

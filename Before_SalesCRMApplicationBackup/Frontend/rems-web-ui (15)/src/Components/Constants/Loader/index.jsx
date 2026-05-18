import React from "react";
import "./index.css";
import { CircularProgress } from "@mui/material";

const Loader = () => {
  return (
    <div className="loader">
      <div className="loader-inner">
        <CircularProgress 
          size={60} 
          sx={{ color: "#7C1034" }} 
        />
        <p style={{ marginTop: "16px", color: "#7C1034", fontWeight: "600" }}>Loading...</p>
      </div>
    </div>
  );
};

export default Loader;

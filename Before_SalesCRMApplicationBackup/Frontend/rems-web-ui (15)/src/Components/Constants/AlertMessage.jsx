// AlertMessage.jsx
import React from "react";
import { useSelector } from "react-redux";

function AlertMessage() {
  const authError = useSelector((state) => state.auth.error);

  if (authError) {
    return <div className="alert alert-danger">{authError}</div>;
  }

  return null;
}

export default AlertMessage;

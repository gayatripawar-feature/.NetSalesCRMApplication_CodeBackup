import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Dashboard from "./Components/Dashboard";
//import SalesDashboard from "./Components/Sales/Dashboard/Index.jsx";
// import SalesCalendar from "./Components/Sales/SalesCalendar";
import SalesAnalyticsDashboard from "./Components/Sales/SalesDashboard/index";  
import SalesCalendar from "./Components/Sales/Calendar/Index.jsx";
import Leads from "./Components/Sales/Lead/index.jsx";
import SharedByDeveloper from "./Components/Sales/SharedByDeveloper/index.jsx";
import LeadsFollowUp from "./Components/Sales/LeadsFollowUp/index.jsx";
import FirstVisits from "./Components/Sales/FirstVisit/index.jsx";
import Home from "./Components/Home/index.jsx";
import Templates from "./Components/Sales/Templates";
import ChannelPartner from "./Components/Sales/ChannelPartner/index.jsx";
import { SessionProvider } from "./Components/SessionContext";
import BookingForm from "./Components/Sales/Bookings/BookingForm";
import AddNewBooking from "./Components/Sales/Bookings/AddNewBooking";
import Sharespace from "./Components/Sales/ShareSpace/index.jsx";
import BasicInformation from "./Components/Developer/BasicInformation/index.jsx";
import AddFirm from "./Components/Developer/BasicInformation/AddFirm.jsx";
import AddProject from "./Components/Developer/BasicInformation/AddProject.jsx";
import AddLandOwner from "./Components/Developer/BasicInformation/AddLandowner.jsx";
import AddFlatAllotment from "./Components/Developer/BasicInformation/AddFlatAllotment.jsx";
import CRMDisplay from "./Components/CRM/CRMDisplay.jsx";
import HomeLoanApplicability from "./Components/CRM/HomeLoanApplicability";
import BankerDetails from "./Components/CRM/BankerDetails";
import ProjectInventoryDetails from "./Components/Developer/Project Inventory/ProjectInventoryDetails";
import AgreementDetails from "./Components/CRM/Agreement/AgreementDetails";
import { baseURL_AUTH, baseURL_LOGIN } from "./Components/BaseCommunication/constants.jsx";

function App() {
  const [session, setSession] = useState({
    authenticated: false,
    id: null,
    name: null,
    loading: true,
  });

  useEffect(() => {
    document.title = "CRM ERP Application";
    const link = document.querySelector("link[rel*='icon']") || document.createElement("link");
    link.type = "image/png";
    link.rel = "icon";
    link.href = "/Logo.png";
    document.head.appendChild(link);

    //  Check session on app load
    const refreshSession = async () => {
      try {
        //  Check  backend session (ASP.NET cookie)
        const response = await fetch(baseURL_AUTH, {
          credentials: "include", // includes .AspNetCore cookie
        });
        if (response.ok) {
          const data = await response.json();
          console.log("Backend session active:", data);
          //   check ID type
          if (data.id) {
            console.log(" ID detected:");
          } else {
            console.warn(" No ID field found in session data.");
          }
          setSession({ ...data, loading: false });
        } else {
          console.warn(" Backend session invalid or expired. Checking SSO...");
          setSession({ authenticated: false, name: null, loading: false });
        }
      } catch (error) {
        console.error(" Session check failed:", error);
        setSession({ authenticated: false, name: null, loading: false });
      }
    };
    refreshSession();
  }, []);

  //  Show loader while checking session value
  if (session.loading) {
    return <div>Loading...</div>;
  }
  //  If user is not authenticated, redirect to Microsoft login
  if (!session.loading && !session.authenticated) {
  const isAtHome = window.location.pathname === "/";
  const isCallback = window.location.pathname.includes("signin-oidc");

  if (!isAtHome && !isCallback) {
    console.log("Redirecting to login...");
    window.location.replace(baseURL_LOGIN);
    return null;
  }
}
  // If authenticated, render dashboard and routes
  return (
    <>
      <SessionProvider value={session}>
        <Router>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route
              path="/dashboard/*"
              element={session.authenticated ? <Dashboard /> : <Navigate to="/" />}
            >
              {/* Default page inside Dashboard */}
              <Route index element={<SalesAnalyticsDashboard />} />

              {/*  nested routes */}
              {/* Sales Route */}
              <Route path="sales/salesdashboard" element={<SalesAnalyticsDashboard />} />
              <Route path="sales/sharedbydeveloper" element={<SharedByDeveloper />} />
              <Route path="sales/salescalander" element={<SalesCalendar />} />
              <Route path="sales/sharespace" element={<Sharespace />} />
              <Route path="sales/leads" element={<Leads />} />
              <Route path="sales/leadsfollowup" element={<LeadsFollowUp />} />
              <Route path="sales/firstvisits" element={<FirstVisits />} />
              <Route path="sales/salestemplates" element={<Templates />} />
              <Route path="sales/booking/bookingform" element={<BookingForm />} />
              <Route path="sales/booking/addnewbooking/:editBookingId?" element={<AddNewBooking />} />
              <Route path="developer/basicinfo" element={<BasicInformation />} />
              <Route path="developer/basicinfo/addfirm" element={<AddFirm />} />
              <Route path="developer/basicinfo/addproject" element={<AddProject />} />
              <Route path="developer/basicinfo/addlandowner" element={<AddLandOwner />} />
              <Route path="developer/basicinfo/addflatallotment" element={<AddFlatAllotment />} />
              <Route path="sales/projectinventory" element={<ProjectInventoryDetails />} />
              <Route path="crm/crm" element={<CRMDisplay />} />
              <Route path="crm/HomeLoan" element={<HomeLoanApplicability />} />
              <Route path="crm/bankerdetails" element={<BankerDetails />} />
              <Route path="sales/channelpartner" element={<ChannelPartner />} />
              <Route path="crm/Agreement" element={<AgreementDetails />} />
            </Route>

          </Routes>


        </Router>
      </SessionProvider>
    </>
  )
}

export default App


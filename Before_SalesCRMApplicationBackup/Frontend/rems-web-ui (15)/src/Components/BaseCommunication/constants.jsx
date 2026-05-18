// import { REACT_APP_URL as baseURL } from "../constants";

//GENERAL CONSTANTS
export const USER_ID = localStorage.getItem("userId")
export const CUSTOMER_ID = localStorage.getItem("Customerid")
export const PAGE_SIZE = 20
export const PAGE_NO = 0
export const SEARCH_TEXT = ""
export const SORT = "id:desc"
export const NO_PAGINATION = "pageNo=0&pageSize=2000000&searchText=&sort=id:desc"
export const GET = "GET"
export const POST = "POST"
export const PUT = "PUT"
export const DELETE = "DELETE"
export const PATCH = "PATCH";

export const baseURL_ENV = import.meta.env.VITE_BASE_API_URL;  
export const LOGIN_URL = import.meta.env.VITE_BASE_LOGIN_URL;
export const baseURL = `${baseURL_ENV}/sales/api`;
export const baseURLINVENTORY = `${baseURL_ENV}/developer/api`;
export const baseURL_AUTH = `${baseURL_ENV}/api/Auth/session`;
export const baseURL_LOGIN = `${baseURL_ENV}/api/auth/login?returnUrl=${LOGIN_URL}/dashboard`;
export const baseURL_LOGOUT = `${baseURL_ENV}/api/auth/logout?returnUrl=${LOGIN_URL}/`;
export const baseURL_AUTH_LOGIN = `${baseURL_ENV}/api/auth/login?returnUrl=`;

//export const baseURL_BANK = "http://localhost:5174";
// if (process.env.REACT_APP_URL) {
//   baseURL = process.env.REACT_APP_URL;
// } else {
//   baseURL = "https://localhost:5289/sales/api/";
// }

//API Endpoints
// Default: leads endpoint without query params (params added by calling code)

// Leads :
export const GET_LEADS = `${baseURL}/Leads`;
export const CREATE = `${baseURL}/Leads`;
export const GET_BY_ID = (id) => `${baseURL}/Leads/${id}`;
export const UPDATE = (id) => `${baseURL}/Leads/${id}`;
export const DELETE_LEAD = (id) => `${baseURL}/Leads/${id}`;
export const ASSIGNMENT = (id) => `${baseURL}/Leads/${id}/assignments`;
export const ENGAGEMENTS = (id) => `${baseURL}/Leads/${id}/engagements`;
export const ENQUIRY_ENGAGEMENTS = (id) => `${baseURL}/enquiries/${id}/engagements`;
export const REACTIVATE = (id, reactivationId) => `${baseURL}/Leads/${id}/reactivation/${reactivationId}/reactivate`;
export const MANAGER_APPROVAL = (id, reactivationId) => `${baseURL}/Leads/${id}/reactivation/${reactivationId}/approve`;

// Enquiries :
// GEt 
export const UPDATE_ENQUIRY = (id) => `${baseURL}/enquiries/${id}`;
export const GET_ENQUIRIES = `${baseURL}/enquiries`;
export const CREATE_ENQUIRY = `${baseURL}/enquiries`;               // Create Enquiry :
export const REACTIVATE_VISIT = (enquiryId, reactivationId) => `${baseURL}/enquiries/${enquiryId}/reactivation/${reactivationId}/reactivate`;
export const VISITMANAGER_APPROVAL = (enquiryId, reactivationId) => `${baseURL}/enquiries/${enquiryId}/reactivation/${reactivationId}/approve`;

export const GET_PROJECT_NAME = `${baseURLINVENTORY}/Inventory/property`;
export const GET_SECTION = (propertyId) =>
  `${baseURLINVENTORY}/Inventory/property/${propertyId}/section`;

export const GET_UNIT_DETAILS = (propertyId, sectionId, unitId) =>
  `${baseURLINVENTORY}/Inventory/property/${propertyId}/section/${sectionId}/unit/${unitId}`;
export const GET_INVENTORY = `${baseURLINVENTORY}/Inventory/property`;
export const ADD_BOOKING = `${baseURL}/bookings`;
export const GET_BANK_LIST = `${baseURL}/bank`;
export const GET_BOOKING_LIST = `${baseURL}/bookings`;
export const CALCULATE_AGREEMENT = `${baseURL}/bookings/calculation`;
export const UPLOAD_BOOKING_DOCUMENT = `${baseURL}/DocumentService/Upload`;
export const DELETE_BOOKING = `${baseURL}/bookings`;

export const GET_FINANCED_BANK_LIST = `${baseURLINVENTORY}/financed/bank`;
export const GET_FINANCED_BANKER_LIST = (id) => `${baseURLINVENTORY}/financed/bank/${id}/banker`;
export const ADD_BANK = `${baseURLINVENTORY}/financed/bank`;
export const EDIT_BANK = (bankId) => `${baseURLINVENTORY}/financed/bank/${bankId}`;
export const ADD_BANKER = (bankId) => `${baseURLINVENTORY}/financed/bank/${bankId}/banker`;
export const EDIT_BANKER = (bankId, bankerId) => `${baseURLINVENTORY}/financed/bank/${bankId}/banker/${bankerId}`;
export const UPLOAD_APF_LETTER = `${baseURL_ENV}/developer/apf/Upload`;
export const DOWNLOAD_APF_LETTER = (id) => `${baseURL_ENV}/developer/apf/View/${id}`;

// Channel Partner Firm:
export const GET_CHANNELPARTNERS_FIRM = `${baseURL}/channelpartner`;
export const CREATE_CHANNELPARTNER_FIRM = `${baseURL}/channelpartner`;   // Create Channel Partner Firm
export const UPDATE_CHANNELPARTNER_FIRM = (id) => `${baseURL}/channelpartner/${id}`;   // Update Channel Partner Firm
export const GET_CHANNELPARTNER_ID = (id) => `${baseURL}/channelpartner/${id}`;   // Get Channel Partner Firm by ID
export const DELETE_CHANNELPARTNER_FIRM = (id) => `${baseURL}/channelpartner/${id}`;   // Delete Channel Partner Firm
//Channel Partner Executive:
export const CREATE_CHANNELPARTNER_EXECUTIVE = (firmId) => `${baseURL}/channelpartner/${firmId}/executive`;   // Create Channel Partner Executive
export const UPDATE_CHANNELPARTNER_EXECUTIVE = (firmId, execId) => `${baseURL}/channelpartner/${firmId}/executive/${execId}`;   // Update Channel Partner Executive
export const DELETE_CHANNELPARTNER_EXECUTIVE = (firmId, execId) => `${baseURL}/channelpartner/${firmId}/executive/${execId}`;   // Delete Channel Partner Executive
export const GET_BOOKING_DOCUMENT = (id) => `${baseURL}/DocumentService/Document/${id}`;

//Get Home loan Applicability API
export const GET_HL_APPLICABILITY = (unitId) => `${baseURL_ENV}/sales/application/${unitId}`; //get home loan applicability details for a unit
export const ADD_HL_APPLICABILITY = `${baseURL_ENV}/sales/application`; //add / edit home loan applicability
export const DASHBOARD_SUMMARY = `${baseURL}/Dashboard/summary`;

export const GET_AGREEMENT = `${baseURL}/Agreement`;
export const GET_AGREEMENT_POA = (propertyId) => `${baseURL}/Agreement/${propertyId}/poa`;
export const GET_AGREEMENT_LOCATION = (propertyId) => `${baseURL}/Agreement/${propertyId}/location`;
export const SCHEDULE_AGREEMENT = (agreementId) => `${baseURL}/Agreement/${agreementId}`;
export const VIEW_AGREEMENT_CHECKLIST = (agreementId) => `${baseURL}/Agreement/${agreementId}/checklist`;

export const getFetchHeaders = async () => {
  return {
    Accept: "application/json",
    "Content-Type": "application/json",
  };
};

export const getFetch = async () => {
  return {
    Accept: "application/json"
  };
};
const Constants = {
    primaryColor: "#7C1034",
    accentButtonHover: "#A52A2A",
    backgroundLightShade: "#F8F1F1",
    backgroundHighlight: "#FDEDEC",
    textPrimary: "#2C2C2C",
    textSecondary: "#555555",
    errorDanger: "#C0392B",
    successConfirmBtn: "#196F3D",
    info: "#4A235A",
    headingFont: { fontSize: "18px", fontWeight: "bold" },
    subtitleFont: { fontSize: "14px", fontWeight: "600" },
    tableTextFont: { fontSize: "14px", fontWeight: "bold" },
    tableHeaderBackground: "#FADBD8",
    tableRowHoverBackground: "#FDEDEC",
    formButtonColor: "#7C1034",
    borderColor: "#B22222",
    formInputBorderColor: {
        "& .MuiOutlinedInput-root": {
            "& fieldset": {
                borderColor: "#B22222",
            },
            "&:hover fieldset": {
                borderColor: "#8B0000",
            },
            "&.Mui-focused fieldset": {
                borderColor: "#A52A2A",
            },
            "&.Mui-disabled fieldset": {
                borderColor: "#8B0000 !important",
            },
        },

        "& .MuiInputLabel-root": {
            color: "#800000",
        },
        "& .MuiInputLabel-root.Mui-focused": {
            color: "#A52A2A",
        },
    },
    formBorderRadius: "5px",
    formPadding: "10px",
    sidebarBackgroundColor: '#7C1034',
    sidebarActiveHighlight: '#FADBD8',
    sidebarIconColor: '#FFFFFF',
    sidebarIconHoverColor: '#FADBD8',
    softBorderColor: '#E5E5E5',
    tableHeaderTextColor: {
        color: '#7C1034',
    },
    checkboxColor: {
        color: '#800000',
        '&.Mui-checked': {
            color: '#800000',
        },
        '&:hover': {
            backgroundColor: 'transparent',
        },
    },

};



export const LEAD_TYPE_MAP = {
    HOT: "hot",
    WARM: "warm",
    COLD: "cold",
    LOST: "lost",
    BOOKED: "booked",
};
// API ──(STATUS_UI_MAP)──▶ UI =>Convert enum/dirty data to readable label (only when displaying (backend ➜ UI))
export const STATUS_UI_MAP = {
    "FOLLOW UP": "Follow Up",
    "FOLLOW_UP": "Follow Up",
    "VISIT SCHEDULED": "Visit Scheduled",
    "VISIT_SCHEDULED": "Visit Scheduled",
    "VISITED": "Visit Done",
    "VISIT DONE": "Visit Done",
    "NOT INTERESTED": "Not Interested",
    "NOT_INTERESTED": "Not Interested",
    "INVALID NUMBER": "Invalid Number",
    "BOOKED PROPERTY IN OTHER PROJECT": "Booked property In Other Project",
    "BOOKED ANOTHER PROPERTY": "Booked property In Other Project",
    "BOOKED": "Booked property In Other Project",
    "ASSIGNED": "Assigned",
    "NOT_REACHABLE": "Not Reachable",
};

// UI → API => Convert readable label to enum ( Only when saving (UI - backend))
export const statusToApi = {
    "Follow Up": "FOLLOW_UP",
    "Visit Scheduled": "VISIT_SCHEDULED",
    "Visit Done": "VISITED",
    "Booked property In Other Project": "BOOKED",
    "Not Interested": "NOT_INTERESTED",
    "Invalid Number": "INVALID_NUMBER",
    "Assigned": "ASSIGNED",
    "Not Reachable": "NOT_REACHABLE"
};

export const salesPersonList = [
    "Ranjeet Rajkumar Kamble",
    "Yogita Satish Dalvi",
    "Shubhangi Omkar Patil",
    "Ajay Ravindra Kate",
    "Ashwini Gaikwad"
];

// If Lead Type is HOT ,WARM ,COLD - show all status option
export const statusList = [
    "Follow Up",
    "Visit Scheduled",
    "Visit Done"
];

export const salesIdToNameMap = [
    { id: "fa98e40f-8e1e-4d1f-9b9b-84319e31afec", name: "Ranjeet Rajkumar Kamble" },
    { id: "c923aa2b-8a44-4b73-81b8-71f59ab54ef4", name: "Yogita Satish Dalvi" },
    { id: "da4210d5-f9b2-47ad-a1d5-22a2ec3f7b14", name: "Shubhangi Omkar Patil" },
    { id: "b039b32f-d061-4454-b79b-ebad3e6f5e75", name: "Ashwini Gaikwad" },
]

// if Lead Type is LOST - show only lost status options
export const lostStatusList = [
    'Not Interested',
    'Booked property In Other Project',
    'Not Reachable'
];

export const leadTypeList = ['Hot', 'Warm', 'Cold', 'Lost', 'Undefined'];

// export const SourceNames = [
//     "Actual Site", "Hoarding", "Facebook", "Instagram", "Website",
//     "Print Media", "Radio", "Google add", "Exhibition", "Online Portal",
//     "Direct call", "Pamphlet", "Channel Partner", "References", "Other", "Walk in"
// ];

export const SourceNames = [
    { label: "Actual Site", value: "ACTUAL_SITE" },
    { label: "Hoarding", value: "HOARDING" },
    { label: "Facebook", value: "FACEBOOK" },
    { label: "Instagram", value: "INSTAGRAM" },
    { label: "Website", value: "WEBSITE" },
    { label: "Print Media", value: "PRINT_MEDIA" },
    { label: "Radio", value: "RADIO" },
    { label: "Google Ads", value: "GOOGLE_ADS" },
    { label: "Exhibition", value: "EXHIBITION" },
    { label: "Online Portal", value: "ONLINE_PORTAL" },
    { label: "Direct Call", value: "DIRECT_CALL" },
    { label: "Pamphlet", value: "PAMPHLET" },
    { label: "Channel Partner", value: "CHANNEL_PARTNER" },
    { label: "References", value: "REFERENCES" },
    { label: "Walk In", value: "WALK_IN" },
    { label: "Other", value: "OTHER" }
];

export const SOURCE_NAME = {
    ACTUAL_SITE: "ACTUAL_SITE",
    HOARDING: "HOARDING",
    FACEBOOK: "FACEBOOK",
    INSTAGRAM: "INSTAGRAM",
    WEBSITE: "WEBSITE",
    PRINT_MEDIA: "PRINT_MEDIA",
    RADIO: "RADIO",
    GOOGLE_ADS: "GOOGLE_ADS",
    EXHIBITION: "EXHIBITION",
    ONLINE_PORTAL: "ONLINE_PORTAL",
    DIRECT_CALL: "DIRECT_CALL",
    PAMPHLET: "PAMPHLET",
    CHANNEL_PARTNER: "CHANNEL_PARTNER",
    REFERENCES: "REFERENCES",
    WALK_IN: "WALK_IN",
    OTHER: "OTHER"  
};

export default Constants;

export const LandOwnerList = [
    { value: "Landowner 1", label: "Landowner 1" },
    { value: "Landowner 2", label: "Landowner 2" }
];

export const firmAssetTypeList = [
    { value: 1, label: "Pragati Associates" },
    { value: 2, label: "Sunrise Developers" }
];

export const OCCUPATION_LIST = [
    { value: "Business", label: "Business" },
    { value: "Service", label: "Service" },
    { value: "Professional", label: "Professional" },
    { value: "Other", label: "Other" }
];

export const GET_FACILITIES_DETAILS = [{ value: "None", label: "None" }, { value: "Other", label: "Other" }];

export const STAMP_DUTY_PERCENT = [{ value: "6", label: "6%" }, { value: "7", label: "7%" }];

export const PAYMENT_MODE = [{ value: "Cheque", label: "Cheque" }, { value: "Bank Transfer", label: "Bank Transfer" }, { value: "Cash", label: "Cash" }];

export const VISIT_STATUS_LIST = [
    "Follow up",
    "Not answered",
    "Callback request",
    "Re-visit Scheduled"
];

export const VISIT_LOST_STATUS_LIST = [
    "Not interested",
    "Not reachable",
    "Booked Other project",
];

export const UNDEFINED = ["Invalid Number"];

export const BOOKING_CANCEL_REASON = [
    { value: "Budget  Issue", label: "Budget  Issue" },
    { value: "Location Mismatch", label: "Location Mismatch" },
    { value: "Unit Preference Mismatch", label: "Unit Preference Mismatch" },
    { value: "Loan Not Approved", label: "Loan Not Approved" },
    { value: "Possession Concern", label: "Possession Concern" },
    { value: "Better Option Elsewhere", label: "Better Option Elsewhere" },
    { value: "Customer Not Responsive", label: "Customer Not Responsive" },
    { value: "Other", label: "Other (Specify)" }
];

export const ZoneTypes = ["East", "West", "North", "South"];

export const TAB_STATUS_MAP = {
    AllFollowUps: "", 
    pendingfollowup: "ASSIGNED,FOLLOW_UP", 
    undefined: "INVALID_NUMBER", 
    visit: "VISIT_SCHEDULED", 
    lost: "LOST,BOOKED,BOOKED_IN_ANOTHER_PROJECT,NOT_INTERESTED,NOT_REACHABLE"
};
// Map a numeric budget (in Lakh) from initial data to the closest label used by the dropdown
export const getBudgetLabelFromNumber = (num) => {
    const n = Number(num);
    if (!Number.isFinite(n) || n <= 0) return "-";

    const ranges = [
        { label: "45 L - 50 L", min: 45, max: 50 },
        { label: "51 L - 55 L", min: 51, max: 55 },
        { label: "56 to 60 L", min: 56, max: 60 },
        { label: "61-65 L", min: 61, max: 65 },
        { label: "66 -70 L", min: 66, max: 70 },
        { label: "71L -75 L", min: 71, max: 75 },
    ];

    const match = ranges.find(r => n >= r.min && n <= r.max);
    return match ? match.label : `${n} L`;
};


export const FundingTypes = ["Select", "Home Loan", "Self Funding"];

export const TrendType = [{label: "Weekly", value: "Weekly"}, {label: "Daily", value: "Daily"}];

export const COLORS = ["#3b82f6", "#f59e0b", "#10b981"];

export const COLORS_PIE_CHART = [
    "#6366F1",
    "#22C55E",
    "#F59E0B",
    "#EF4444",
    "#14B8A6",
    "#8B5CF6"
];

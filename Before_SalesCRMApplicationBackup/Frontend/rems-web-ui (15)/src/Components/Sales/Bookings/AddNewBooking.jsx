import React, { useState, useEffect } from 'react';
import { useMediaQuery, useTheme} from '@mui/material';
import { FaUsers , FaFileAlt} from "react-icons/fa";
import { toast } from 'react-toastify';
import Constants from '../../Constants';
import { AiOutlineUser } from "react-icons/ai";
import { AiOutlineProject } from "react-icons/ai";
import { AiFillCar } from "react-icons/ai";
import { GiHouseKeys } from "react-icons/gi";
import InputFormCreator from '../../Constants/InputFormCreator';
import {validateAadhaar, validateMobile, validateName, validatePAN, validateEmail, calculateAreaFromDimensions, safeTrim,validateByType} from '../../Constants/Utils/index';
import { v4 as uuidv4 } from "uuid";
import { getEnquiriesAPI, getPropertyAPI, getSectionAPI, getUnitDetailsAPI, addBookingAPI, getBankListAPI, getBookingListAPI, calculateAgreementAPI, uploadDocumentAPI} from "../../BaseCommunication/action";
import {OCCUPATION_LIST, STAMP_DUTY_PERCENT, PAYMENT_MODE} from "../../Constants";
import { useDispatch, useSelector } from "react-redux";
import { setBookingData, clearBookingData } from "./redux/bookingSlice";
import { useContext } from "react";
import { SessionContext } from "../../SessionContext";
import { useParams } from "react-router-dom";
import Loader from "../../Constants/Loader";

    const sections = [
        { label: "Personal Information", icon: <AiOutlineUser size={20} />, createLabel: "Personal Information" },
        { label: "Co-Allottees", icon: <FaUsers size={20} />, createLabel: "Co-Allottees" },
        { label: "Particulars of Flat", icon: <AiOutlineProject size={20} />, createLabel: "Particulars of Flat" },
        { label: "Parking Details", icon: <AiFillCar size={20} />, createLabel: "Parking Details" },
        { label: "Consideration", icon: <GiHouseKeys size={20} />, createLabel: "Consideration" },
        { label: "Documents", icon: <FaFileAlt size={20} />, createLabel: "Documents" }
    ];
    
    const initialAllotteeDocuments = { panCard: [], aadhaarCard: [], marriageCertificate: [], passportPhoto: [], otherDocuments: [] };

    const initialCoAllotteesDocuments = [{ panCardCoAllottee: [], adhaarCardCoAllottee: [], marriageCertificateCoAllottee: [], passportPhotoCoAllottee: [], otherDocumentsCoAllottee: [] }];

    const initialCoAllottees = [{id: uuidv4(), nameOfCoAllottee: "", dateOfBirthCoAllottee: "", occupationOfCoAllottee: "", panNoOfCoAllottee: "", aadharNoOfCoAllottee: "", mobileOfCoAllottee: "", emailOfCoAllottee: "", stateOfCoAllottee: "", cityOfCoAllottee:"", pincodeOfCoAllottee:""}];

    const initialFormData = {
        enquiryId: "",
        projectName: "",
        dateOfFlatBooking: "",
        nameOfAllottee: "",
        sourceName: "",
        dateOfBirth: "",
        occupation: "",
        panNo: "",
        aadharNo: "",
        mobileNo: "",
        alternateMobileNo: "",
        whatsAppNo: "",
        emailId: "",
        address: "",

        carpetArea: "",
        superBuiltUpArea: "",
        wing: "",
        flatNo: "",
        type: "",
        soldRate: "",
        enclosedBalcony: "",
        openBalcony: "",
        terrace: "",
        floor: "",
        totalConsideration: "",
        bookingAmount: "",
        stampDuty: "",
        stampDutyPercent: "",
        registrationFee: "",
        gstAmount: "",
        paymentMode: "",
        bankName: "",
        bankDetails: "",
        otherOpenBalcony: "",
        otherTerrace: "",        
        parking: "",
        parkingDimensions: "",
        parkingArea: "",
        chequeTRN: "",
        chequeTRNDate: "",
        City: "",
        State: "",
        PinCode: ""
    };
            
    const AddNewBooking = () => {
    
    const dispatch = useDispatch();
    const { bookingId, customerIds } = useSelector((state) => state.booking); 
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
    const [enquiries, setEnquiries] = useState([]);    
    const [submittedEnquiries, setSubmittedEnquiries] = useState([]);
    const [loading, setLoading] = useState(false);
    const params = useParams();

    // route param is string; normalize to number or null
    const bookingIdParam = params?.editBookingId;
    const editBookId = bookingIdParam ? Number(bookingIdParam) : null;
    const mode = bookingIdParam ? "edit" : "add";
  //  State variables for documents of main allottee
    
    const [allotteeDocuments, setAllotteeDocuments] = useState(initialAllotteeDocuments);

    //  State variables for documents of co-allottees
    
    const [coAllotteesDocuments, setCoAllotteesDocuments] = useState(initialCoAllotteesDocuments);

    // State for managing multiple co-allottees
    
    const [coAllottees, setCoAllottees] = useState(initialCoAllottees);
    const [activeCoIndex, setActiveCoIndex] = useState(0);

    //error states for main allottee
    const [errors, setErrors] = useState({enquiryIdError: "", projectNameError: "", sourceNameError: "",dateOfFlatBookingError:"", nameOfAllotteeError: "",dateOfBirthError:"", occupationError:"", panNoError:"", aadharNoError:"", mobileNoError:"", alternateMobileNoError:"", whatsAppNoError:"", emailIdError:"", addressError:"", carpetAreaError:"", wingError:"", flatNoError:"", typeError:"", soldRateError:"", enclosedBalconyError:"", openBalconyError:"", terraceError:"", totalConsiderationError:"", bookingAmountError:"", paymentModeError:"", stampDutyPercentError : "", chequeTRNError:"", chequeTRNDateError:"", bankNameError:"", bankDetailsError:"", CityError:"", StateError:"", PinCodeError:"",parkingError:"" });

    const [errorsCA, setErrorsCA] = useState([]);
    const [submittedData, setSubmittedData] = useState([]);
    const [expandedSection, setExpandedSection] = useState(0);
    const [selectedTab, setSelectedTab] = useState("personalInformation");
        
    const [formData, setFormData] = useState(initialFormData);
    const [projectList, setProjectList] = useState([]);
    const [sectionList, setSectionList] = useState([]);
    const [unitList, setUnitList] = useState({});
    const [bankOptions, setBankOptions] = useState([]);
    const [loadingBanks, setLoadingBanks] = useState(false);
    const [projectSearch, setProjectSearch] = useState("");
    const [editBookingData, setEditBookingData] = useState([]);

    const session = useContext(SessionContext);

    const fetchBankNames = async () => {
            try {
                    setLoadingBanks(true);
                    const response = await getBankListAPI(1, 100, "", "");
                    const bankData = response.data;
                
                    // API gives bankData array     
                    const bankList = Array.isArray(bankData) ? bankData : [];
                    setBankOptions(bankList);
            } catch (err) {
                console.error("Failed to fetch banks", err);
            } finally {
                setLoadingBanks(false);
            }
    };

    // Fetch project names on mount
    const fetchDefaultProjects = async () => {
        try {
                const response_prop = await getPropertyAPI(1, 50, "", "");
                const projectData = response_prop.data;
                // API gives projectData array     
                const projectList = Array.isArray(projectData) ? projectData : [];
                setProjectList(projectList);
                        
        } catch (error) {
                console.error("Error fetching projects:", error);
        }
    };

    useEffect(() => {
            fetchBankNames();
            fetchDefaultProjects();
    }, []);

    const bankAssetTypeList = bankOptions ? bankOptions.map(bank => ({ value: bank.bankName, label: bank.bankName })) : [];

    useEffect(() => {
        if (formData.nameOfAllottee) {
            handleInputChange("nameOfAllottee", formData.nameOfAllottee);
        }

        if (formData.emailId) {
            handleInputChange("emailId", formData.emailId);
        }
    }, [formData.nameOfAllottee, formData.emailId]);

    useEffect(() => {
        if (!editBookId) return;

        const fetchBookingDetails = async () => {
        try {
            //get booking by id API
            const response = await getBookingListAPI(editBookId);
            const data = response.data.pagedRecords;
            
            const booking = data?.[0];
            setEditBookingData(booking);
            if (!booking) return;
            
            const primaryAllottee = booking.allotees?.find(
            a => a.alloteeType?.typeName === "Allotee"
            );

            const customer = primaryAllottee?.customer || {};
            const customerDocs = customer.documents || [];
            const custIds = [customer.id];

            const fullName = [
            customer.firstName,
            customer.middleName,
            customer.lastName
            ].filter(Boolean).join(" ");

            const facility = booking?.unit?.facilities;
            const parking = booking?.unit?.unitParking;            
            
            const mappedFormData = {
            enquiryId: booking?.enquiry?.id || null,
            projectName: booking.propertyId || null,

            dateOfFlatBooking: booking.bookingDate || "",

            nameOfAllottee: fullName,

            sourceName: booking.enquiry?.source || "",

            dateOfBirth: customer.dateOfBirth || "",
            occupation: customer.occupation || "",
            panNo: customer.panNo || "",
            aadharNo: customer.aadharNo || "",
            mobileNo: customer.phone || "",
            alternateMobileNo: customer.alternateNo || "",
            whatsAppNo: customer.whatsapp || "",
            emailId: customer.email || "",
            address: customer.address || "",
            City: customer.city || "",
            State: customer.state || "",
            PinCode: customer.pinCode || "",

            carpetArea: booking.unit?.carpetArea || "",
            superBuiltUpArea: booking.unit?.superBuiltUpArea || "",
            wing: booking.sectionId || "",
            flatNo: booking?.unit?.unitId || null,
            type: booking.unit?.unitConfiguration || "",
            soldRate: booking.finalSquareFtRate || "",

            floor: booking.unit?.floorNumber || "",
            totalConsideration: booking.agreementCost || "",
            bookingAmount: booking.bookingAmount || "",
            stampDuty: booking.stampDuty || "",
            registrationFee: booking.registrationFees || "",
            gstAmount: booking.gstAmount || "",

            paymentMode: booking.paymentMode || "",
            bankName: booking?.bankName || "",
            chequeTRN: booking.chequeNo || "",
            chequeTRNDate: booking.chequeDate || "",

            // Not available in API
            enclosedBalcony: (facility?.facilityName === "encloseBalcony" || facility?.facilityName === "enclosedBalcony") ? facility?.area : "",
            openBalcony: (facility?.facilityName === "openBalcony" || facility?.facilityName === "OpenBalcony") ? facility?.area : "",
            terrace: (facility?.facilityName === "terrace" || facility?.facilityName === "Terrace") ? facility?.area : "",            
            parking: parking?.parkingId || null,
            parkingDimensions:  parking?.ParkingDimension || "",
            parkingArea: parking?.area || null,
            stampDutyPercent: STAMP_DUTY_PERCENT,
            bankDetails: booking?.branchName
        };

        const mappedCoAllottees = booking.allotees
            ?.filter(a => a.alloteeType?.typeName !== "Allotee")
            ?.map(a => {
                const c = a.customer;
                custIds.push(c.id);
                custIds.push(c.id);
                return {
                id: a.id,
                nameOfCoAllottee: [
                    c.firstName,
                    c.middleName,
                    c.lastName
                ].filter(Boolean).join(" "),
                dateOfBirthCoAllottee: c.dateOfBirth || "",
                occupationOfCoAllottee: c.occupation || "",
                panNoOfCoAllottee: c.panNo || "",
                aadharNoOfCoAllottee: c.aadharNo || "",
                mobileOfCoAllottee: c.phone || "",
                emailOfCoAllottee: c.email || "",
                stateOfCoAllottee: c.state || "",
                cityOfCoAllottee: c.city || "",
                pincodeOfCoAllottee: c.pinCode || ""
                };
            }) || initialCoAllottees;
            
            //set booking id and customer ids in redux for uploading documents without updating booking at edit mode
            dispatch(setBookingData({
                    bookingId: editBookId,
                    customerIds: custIds
            }));
            setFormData(mappedFormData);
            setAllotteeDocuments(initialAllotteeDocuments);
            setCoAllottees(mappedCoAllottees);
            setCoAllotteesDocuments(initialCoAllotteesDocuments);
            
        } catch (err) {
            console.error("Error fetching booking:", err);
        }
    };

        fetchBookingDetails();
    }, [editBookId]);   
        
        //fetch projects on search
        useEffect(() => {
                // Search cleared → reset to default list
                if (!projectSearch || projectSearch.trim().length === 0) {
                    fetchDefaultProjects();
                    return;
                }
                // Search with less than 2 chars → ignore        
                if (projectSearch.length < 2) return;
        
                const timer = setTimeout(() => {
                    const fetchProjectsBySearch = async () => {
                    try {
                        const response = await getPropertyAPI(1, 50, projectSearch, "");                        
                        const projectData = response.data;
                        setProjectList(Array.isArray(projectData) ? projectData : []);
                    } catch (error) {
                        console.error("Error searching projects:", error);
                    }
                    };
        
                    fetchProjectsBySearch();
                }, 400); // 400ms debounce
        
                return () => clearTimeout(timer);
        }, [projectSearch]);
    
    useEffect(() => {
            const fetchEnquiries = async () => {
                try {
                    const response = await getEnquiriesAPI(0, 50, "", "");
                    const data = response.data;
    
                    // API gives pagedRecords array
                    const enquiryList = Array.isArray(data.pagedRecords) ? data.pagedRecords : [];
                    setEnquiries(enquiryList);
                } catch (error) {
                    console.error("Error fetching enquiries:", error);
                }
            };
    
            fetchEnquiries();
    }, []);

    useEffect(() => {
        if (!formData.projectName) return;

        const fetchSections = async () => {                
                try {
                    const resp = await getSectionAPI(formData.projectName,1, 50, "", "");
                    const sectionData = resp.data;

                    // API gives projectData array     
                    const sectionList = Array.isArray(sectionData) ? sectionData : [];
                    setSectionList(sectionList);

                } catch (error) {
                    console.error("Error fetching sections:", error);
                }
        };    
        fetchSections();        
    },[formData.projectName]);

    useEffect(() => {
        if (!formData.projectName || !formData.wing || !formData.flatNo) return;

        const fetchUnitDetails = async () => {                
                try {
                    const respUnitDetails = await getUnitDetailsAPI(formData.projectName, formData.wing, formData.flatNo, 1, 50, "", "");

                    setUnitList(respUnitDetails.data);
                } catch (error) {
                    console.error("Error fetching units:", error);
                }
        };    
        fetchUnitDetails();        
    },[formData.projectName, formData.wing, formData.flatNo]);
    
    //fetch bookings for setting already booked enquiry IDs
    useEffect(() => {
                const fetchBookings = async () => {
                    try {
                        const resp = await getBookingListAPI("","","", 1, 50);
                        
                        const bookingData = resp?.data?.pagedRecords || [];
                        setSubmittedData(bookingData || []);
                    
                        // Extract enquiry IDs
                        const bookedIds = bookingData
                        .map(b => b?.enquiry?.id)
                        .filter(Boolean); // remove undefined/null safely

                        setSubmittedEnquiries(bookedIds);
                    } catch (error) {
                        console.error("Error fetching bookings:", error);
                        toast.error(`Failed to fetch bookings: ${error.message}`, { position: "top-right" });
                    }
            };
            fetchBookings();
    }, []);

    useEffect(() => {
        if(!formData.superBuiltUpArea && !formData.soldRate && !formData.stampDutyPercent) return;
        const timeout = setTimeout(() => {
            calculateAgreement();
        }, 500); // 500ms delay

        return () => clearTimeout(timeout);
        }, [
        formData.superBuiltUpArea,
        formData.soldRate,
        formData.stampDutyPercent
    ]);

    //reset all parking related fields when user changes project name
    useEffect(() => {
        if(!formData.projectName){
            setFormData(prev => ({
                ...prev,
                wing: "",
                flatNo: "",
                carpetArea: "",
                superBuiltUpArea: "",
                openBalcony: "",
                enclosedBalcony: "",
                terrace: "",
                parking: "",
                parkingDimensions: "",
                parkingArea: "",
                type: "",
                floor: ""
            }));
        }
    }, [formData.projectName]);

    useEffect(() => {
        if (!formData.flatNo) {
            setFormData(prev => ({
                ...prev,
                carpetArea: "",
                superBuiltUpArea: "",
                type: "",
                floor: "",
                enclosedBalcony: "",
                openBalcony: "",
                terrace: ""
            }));
        }
    }, [formData.flatNo]);

    useEffect(() => {
        if (!formData.flatNo || !unitList) return;
        
        const selectedUnit = unitList;
        const carpetArea = selectedUnit.carpetArea ? selectedUnit.carpetArea : "";
        const superBuiltUpArea = selectedUnit.superBuiltUpArea ? selectedUnit.superBuiltUpArea : "";
        const unitType = selectedUnit.unitConfiguration ? selectedUnit.unitConfiguration : "";
        const unitFloor = selectedUnit.floorNumber ? selectedUnit.floorNumber : "";

        if (selectedUnit) {
            const enclosed = selectedUnit.facilities.filter(
            f => (f.facilityName === "Enclosed Balcony" || f.facilityName === "Enclose Balcony")
            );

            const open = selectedUnit?.facilities?.filter(
            f => f.facilityName === "Open Balcony"
            );

            const terrace = selectedUnit?.facilities?.filter(
            f => f.facilityName === "Terrace"
            );

            setFormData((prev) => ({
                ...prev,
                carpetArea: carpetArea ? carpetArea : "",
                superBuiltUpArea: superBuiltUpArea ? superBuiltUpArea : "",
                type : unitType ? unitType : "",
                floor : unitFloor ? unitFloor : "",
                enclosedBalcony: enclosed.length > 0 ? enclosed[0].area : "",
                openBalcony: open.length > 0 ? open[0].area : "",
                terrace: terrace.length > 0 ? terrace[0].area : ""
            }));
        }
        else{
            setFormData((prev) => ({
                ...prev,
                carpetArea: "",
                superBuiltUpArea: "",
                type : "",
                floor : "",
                enclosedBalcony: "",
                openBalcony: "",
                terrace: ""
            }));
        }

    },[unitList]);

    let enquiryAssetTypeList;

    if(!editBookId){
        enquiryAssetTypeList = enquiries
            .filter(enq => !submittedEnquiries?.includes(enq.id))
            .map(enq => ({
                value: enq.id,
                label: `ENQ ${enq.id} — ${enq.name}`
            }));
    }
    else if (editBookId && editBookingData?.enquiry?.id) {           
            enquiryAssetTypeList = enquiries
            .filter(enq => enq.id === editBookingData.enquiry.id)
            .map(enq => ({
                value: enq.id,
                label: `ENQ ${enq.id} — ${enq.name}`
            }));        
    }

    const projectAssetTypeList =  projectList
                                    .map(pn => ({
                                        value: pn.id,
                                        label: pn.name
                                    }));
                    
    const wingAssetTypeList = sectionList.map(sc => ({
                                        value: sc.sectionId,
                                        label: sc.sectionName
    }));      

    const selectedProject = projectList.find(
        project => String(project.id) === String(formData.projectName)
    );
    
    const selectedSection = sectionList.find(
        sec => String(sec.sectionId) === String(formData.wing)
    );

    //flat details list
    let flatAssetTypeList = [], parkingAssetTypeList = [];    
        
    flatAssetTypeList = selectedSection?.units
                                .map(unit => ({
                                value: unit.unitId,
                                label: unit.unitNumber
                                })) || [];
        

    parkingAssetTypeList = selectedProject?.propertyParkings?.map((parking) => ({
            value: parking.id,
            label:  `${parking.description} — ${parking.parkingSlot}`
        })) || [];
                
    if(mode === "edit"){
        if(editBookingData?.unit !== null){
            flatAssetTypeList.push({
                                value: editBookingData?.unit?.unitId,
                                label: editBookingData?.unit?.unitNumber
                                });
        }
        if(editBookingData?.unit?.unitParking !== null){                        
            parkingAssetTypeList.push({
                                    value: editBookingData?.unit?.unitParking?.parkingId,
                                    label:  `${editBookingData?.unit?.unitParking?.description} — ${editBookingData?.unit?.unitParking?.parkingNumber}`
                                });
        }
    }
    
    const calculateAgreement = async () => {

        const area = Number(formData.superBuiltUpArea);
        const rate = Number(formData.soldRate);
        const stamp = Number(formData.stampDutyPercent);

        if (!area || !rate || !stamp) return;

        try {
            const response = await calculateAgreementAPI(area, rate, stamp);
            const agmtData = response.data; 
                setFormData(prev => ({
                    ...prev,
                    totalConsideration: agmtData.agreementCost,
                    stampDuty: agmtData.stampDuty,
                    registrationFee: agmtData.registrationFee,
                    gstAmount: agmtData.gstAmount
                })); 
        } catch (error) {
            console.error("Agreement calculation failed", error);
            toast.error(error.message);
        }
    };

    const handleEnquirySelect = (enquiryId) => {
        const selected = enquiryId ? enquiries.find(e => e.id === enquiryId.value) : null; //submitted enquiries data
        
        if(selected === "" || selected === null || selected === undefined){
            setErrors(prev => ({...prev, enquiryIdError: "Please select enquiry number"}));
            setFormData(prev => ({ ...prev, enquiryId: null }));
            return;
        }
        else{
            setErrors(prev => ({...prev, enquiryIdError: ""}));
        }
    
        // Populate formData in form based on selected enquiry
        setFormData((prev) => ({
            ...prev,
            enquiryId: enquiryId.value,
            nameOfAllottee: selected?.name || "",
            mobileNo: selected?.phone || "",
            alternateMobileNo: selected?.alternateNo || "",
            whatsAppNo: selected?.phone || "",
            emailId: selected?.email || "",
            address: selected?.address || "",
            dateOfBirth: selected?.dateOfBirth || "",
            occupation: selected?.occupation || "",
            panNo: selected?.panNo || "",
            aadharNo: selected?.aadharNo || "",
            sourceName: selected?.source || ""
        }));
    };

    const createEmptyCoAllottee = () => ({
        id: uuidv4(),
        nameOfCoAllottee: "", 
        dateOfBirthCoAllottee: "", 
        occupationOfCoAllottee: "", 
        panNoOfCoAllottee: "", 
        aadharNoOfCoAllottee: "", 
        mobileOfCoAllottee: "", 
        emailOfCoAllottee: "",
        stateOfCoAllottee: "",
        cityOfCoAllottee: "",
        pincodeOfCoAllottee: ""
    });

    const createEmptyCoAllotteeDocuments = () => ({ 
        panCardCoAllottee: [], 
        adhaarCardCoAllottee: [], 
        marriageCertificateCoAllottee: [], 
        passportPhotoCoAllottee: [], 
        otherDocumentsCoAllottee: []
    });   

    const handleAddCoAllottee = () => {
        setCoAllottees(prev => [
                ...prev,
                createEmptyCoAllottee()
        ]);
        if(coAllottees?.length > 1){
            setCoAllotteesDocuments(prev => [
                    ...prev,
                    createEmptyCoAllotteeDocuments()
            ]);
        }
        
        setActiveCoIndex(coAllottees.length);
        setExpandedSection(1); // index of Co-Allottees section for rendering UI of add new co-allottees        
    };

    const handleInputChange = (field, value) => {           
        // Validation for specific fields
        let nameOfAllotteeErr = validateName(value);
        if ((field === "nameOfAllottee" ) && nameOfAllotteeErr !== "") {
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: nameOfAllotteeErr
            }));
        }
        else{ 
            setErrors(prev => ({...prev, [field+"Error"]: ""})); // Clear error when user starts typing
        }
        
        let mobileErr = validateMobile(value);
        if ((field === "mobileNo" || field === "alternateMobileNo" || field === "whatsAppNo") && (value.length > 10 || value.length < 10)) {
            setErrors(prev => ({...prev,
                [field+"Error"]: "Mobile number should be exact 10 digits."
            }));
        }
        else if ((field === "mobileNo" || field === "alternateMobileNo" || field === "whatsAppNo") && mobileErr !== "") {
            setErrors(prev => ({...prev,
                [field+"Error"]: mobileErr
            }));
        }else{
            setErrors(prev => ({...prev, [field+"Error"]: ""}));
        }

        // Validation for adhaar card field     
        let adhaarErr = validateAadhaar(value); 
        if(field === "aadharNo" && !value){
            setErrors(prev => ({...prev, [field+"Error"]: "Please enter 12 digits aadhar number"}));
        }
        else if ((field === "aadharNo") && (value.length > 12 || value.length < 12)) {
            setErrors(prev => ({...prev, [field+"Error"]: "Aadhar number should be exact 12 digits."}));
        }
        else if ((field === "aadharNo") && (value.length === 12) && adhaarErr !== "") {            
            setErrors(prev => ({...prev, [field+"Error"]: adhaarErr }) );
        }
        else {
            setErrors(prev => ({...prev, [field+"Error"]: ""}) );
        }
        
        // Validation for PAN card field
        let panErr = validatePAN(value);
        if ((field === "panNo") && (value.length > 10 || value.length < 10)) {
                setErrors(prev => ({
                    ...prev,
                    [field+"Error"]: "PAN no must be exactly 10 characters"
                }));
        } 
        else if ((field === "panNo") && value.length === 10 && panErr !== "") {
                setErrors(prev => ({
                    ...prev,
                    [field+"Error"]: panErr
                }));
        }
        else{
                setErrors(prev => ({...prev, [field+"Error"]: ""}))
        }

        let emailErr = validateEmail(value);
        if ((field === "emailId" ) && emailErr !== "") {
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: emailErr
            }));
        }
        else{ 
            setErrors(prev => ({...prev, [field+"Error"]: ""})); // Clear error when user starts typing
        }

        if(field === "City" && !value){
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: field + " is required"
            }));
        }
        else{ 
            setErrors(prev => ({...prev, [field+"Error"]: ""})); // Clear error when user starts typing
        }

        if(field === "State" && !value){
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: field + " is required"
            }));
        }
        else{ 
            setErrors(prev => ({...prev, [field+"Error"]: ""})); // Clear error when user starts typing
        }

        let pinCodeErr = validateByType("pinCode", value);
        if(field === "PinCode" && pinCodeErr){
            setErrors(prev => ({
                ...prev,
                PinCodeError: pinCodeErr
            }));
        }
        else{ 
            setErrors(prev => ({...prev, PinCodeError : ""})); // Clear error when user starts typing
        }

        if(field === "address" && !value){
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: "Address is required"
            }));
        }
        else{ 
            setErrors(prev => ({...prev, [field+"Error"]: ""})); // Clear error when user starts typing
        }
        
        if(field === "soldRate" && !value){
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: "Sold rate is required"
            }));
        }
        else if(field === "soldRate" && value < 0){
            setErrors(prev => ({
                ...prev,
                [field+"Error"]: "Sold rate must be greater than zero"
            }));
        }
        else{ 
            setErrors(prev => ({...prev, [field+"Error"]: ""})); // Clear error when user starts typing
        }

        if (field === "chequeTRN") {
            const numValue = Number(value);

            if (!value) {
                setErrors(prev => ({
                    ...prev,
                    chequeTRNError: "Cheque TRN is required"
                }));
            }
            else if (isNaN(numValue)) {
                setErrors(prev => ({
                    ...prev,
                    chequeTRNError: "Cheque TRN must be a number"
                }));
            }
            else if (numValue <= 0) {
                setErrors(prev => ({
                    ...prev,
                    chequeTRNError: "Cheque TRN must be greater than zero"
                }));
            }
            else {
                setErrors(prev => ({ ...prev, chequeTRNError: "" }));
            }
        }
        
        //  FIX DATE FIELDS HERE
        if (field === "dateOfBirth" || field === "dateOfFlatBooking" || field === "chequeDate" || field === "dateOfBirthCoAllottee" || field === "chequeTRNDate") {
            // Formats as yyyy-MM-dd (backend required)
            const formatted = value ? value.split("T")[0] : "";
            setFormData(prev => ({ ...prev, [field]: formatted }));
        }
        else {
            // Normal update for other fields
            setFormData(prev => ({ ...prev, [field]: value }));
        }        
    };
    // Handle select changes
    const handleSelectChange = (field, value, requiredField, label) => {
        
        if((value === "" || value === null || value === undefined) && requiredField === true){
            setErrors(prev => ({...prev, [field+"Error"]: "Please select "+ label}));
            if(field === "wing" && !value){
                setFormData(prev => ({
                    ...prev,
                    flatNo: "",
                    carpetArea: "",
                    superBuiltUpArea : "",
                    type: "",
                    floor: "",
                    enclosedBalcony: "",
                    openBalcony: "",
                    terrace: "" 
                }));
            }else{
                setFormData(prev => ({ ...prev, [field]:"" }));
            }
            return;
        }        
        else if (value) {
            // remove error if value is selected
            setErrors(prev => ({ ...prev, [`${field}Error`]: "" }));
        }

        setFormData(prev => {
        const updated = { ...prev, [field]: value };
        
        // Auto clear cheque/bank fields if Cash
        if (field === "paymentMode" && value === "Cash") {
            updated.chequeTRN = "";
            updated.chequeTRNDate = "";
            updated.bankName = "";
            updated.bankDetails = "";
        }
        else {
            updated.chequeTRN = updated.chequeTRN || "";
            updated.chequeTRNDate = updated.chequeTRNDate || "";
            updated.bankName = updated.bankName || "";
            updated.bankDetails = updated.bankDetails || "";
        }

        return updated;
        });
    };

    const handleUnitChange = (value) => {
        if(value === "" || value === null || value === undefined){
            setErrors(prev => ({...prev, flatNoError: "Please select flat no"}));
            setFormData(prev => ({ 
                ...prev, 
                flatNo: ""                
            }));
            return;
        }        
        else if (value) {
            // remove error if value is selected
            setErrors(prev => ({ ...prev, flatNoError: "" }));
        }

        setFormData(prev => {
            const updated = { ...prev, flatNo: value };
            return updated;
        });
    };

    const handleParkingChange = (value) => {
        
        if(value === "" || value === null || value === undefined){
            setErrors(prev => ({...prev, ["parkingError"]: "Please select parking slot"}));
            setFormData(prev => ({ ...prev, 
                ["parking"]:"", 
                ["parkingDimensions"]: "", 
                ["parkingArea"]: "" 
            }));
            return;
        }        
        else if(value) {
            // remove error if value is selected
            setErrors(prev => ({ ...prev, ["parkingError"]: "" }));
        }
       
        const selectedParking = selectedProject?.propertyParkings?.filter((parking) => parking.id === Number(value)); //returns single object
        
        if(selectedParking?.length > 0){
            const parkingObj = selectedParking[0];
            const area = calculateAreaFromDimensions(parkingObj.dimensions);
            
                setFormData((prev) => ({
                    ...prev,
                    parking: value,
                    parkingDimensions: parkingObj.dimensions,
                    parkingArea: area                
                }));
        }
        else {
            // If parking not found (safety fallback)
            setFormData((prev) => ({
                ...prev,
                parking: value,
                parkingDimensions: "",
                parkingArea: ""
            }));
        }
    };  

    const validateForm = () => {
        const newErrors = {};
     
        if (safeTrim(formData.enquiryId) === "")
            newErrors.enquiryIdError = "Please select enquiry number";          
            
        let nameError = safeTrim(validateName((formData.nameOfAllottee)));
        if(nameError !== "")
            newErrors.nameOfAllotteeError = nameError;
                 
        let mobileError = safeTrim(validateMobile((formData.mobileNo)));
        if (mobileError !== "")
            newErrors.mobileNoError = mobileError;

        if(formData.alternateMobileNo !== ""){
            let altMobileError = safeTrim(validateMobile((formData.alternateMobileNo)));
            if (altMobileError !== "")
                newErrors.alternateMobileNoError = altMobileError;
        }
        
        if (!safeTrim(formData.dateOfFlatBooking))
            newErrors.dateOfFlatBookingError = "Date of flat booking is required";

        if (!safeTrim(formData.dateOfBirth))
            newErrors.dateOfBirthError = "Date of birth is required";

        if (!safeTrim(formData.occupation))
            newErrors.occupationError = "Please select occupation";

        let panError = safeTrim(validatePAN((formData.panNo)));
        if (panError !== "")
            newErrors.panNoError = panError;

        let adhaarError = safeTrim(validateAadhaar((formData.aadharNo)));
        if (adhaarError !== "")
            newErrors.aadharNoError = adhaarError;
        
        let whatsappError = safeTrim(validateMobile((formData.whatsAppNo)));
        if (whatsappError === "Mobile number is required")
            newErrors.whatsAppNoError = "WhatsApp number is required";

        else if(whatsappError === "Mobile number should be exact 10 digits!")
            newErrors.whatsAppNoError = "Please enter exact 10 digits whatsApp number";

        let emailError = safeTrim(validateEmail((formData.emailId)));
        if (emailError !== "")
            newErrors.emailIdError = emailError;
        
        if (safeTrim(formData.City) === "")
            newErrors.CityError = "City is required";    
           
        if (!safeTrim(formData.State))
            newErrors.StateError = "State is required";

        let pinCodeErr = validateByType("pinCode", safeTrim(formData.PinCode));
        if (pinCodeErr !== "")
            newErrors.PinCodeError = pinCodeErr;

        if (!safeTrim(formData.address))
            newErrors.addressError = "Address is required";

       if (Object.values(newErrors).some(Boolean)){
           setErrors(prev => ({ ...prev, ...newErrors }));            
            return false;            
        }   
        
        return true;     
    };

    const validateCoAllottees = () => {        
        const newErrors = [];
        
        for (let i = 0; i < coAllottees.length; i++) {
            const co = coAllottees[i];
            newErrors[i] = {};

            // check if name entered
            if (co.nameOfCoAllottee && safeTrim(co.nameOfCoAllottee) !== "") {
                let nameErr = validateByType("name",co.nameOfCoAllottee);
                newErrors[i].name = nameErr ? nameErr : "";

                if (!co.dateOfBirthCoAllottee || safeTrim(co.dateOfBirthCoAllottee) === "") {                    
                    newErrors[i].dob = `Date of birth is required`; 
                }

                if (!co.occupationOfCoAllottee || safeTrim(co.occupationOfCoAllottee) === "") {
                    newErrors[i].occupation = `Occupation is required`;                   
                }

                let panErr = validateByType("pan",co.panNoOfCoAllottee);
                newErrors[i].panNo = panErr ? panErr : "";                    
                
                let aadharErr = validateByType("aadhaar",co.aadharNoOfCoAllottee);
                newErrors[i].aadharNo = aadharErr ? aadharErr : "";
                
                let mobileErr = validateByType("mobile",co.mobileOfCoAllottee);
                newErrors[i].mobileNo = mobileErr ? mobileErr : "";
                
                let emailErr = validateByType("email",co.emailOfCoAllottee);                
                newErrors[i].email = emailErr ? emailErr : "";              

                if (!co.stateOfCoAllottee || safeTrim(co.stateOfCoAllottee) === "") {
                    newErrors[i].state = `State is required`;                   
                }

                if (!co.cityOfCoAllottee || safeTrim(co.cityOfCoAllottee) === "") {
                    newErrors[i].city = `City is required`;                    
                }

                let pinErr = validateByType("pinCode", co.pincodeOfCoAllottee);
                newErrors[i].pinCode = pinErr ? pinErr : "";
                
            }
            else if (
                co.dateOfBirthCoAllottee ||
                co.occupationOfCoAllottee ||
                co.panNoOfCoAllottee ||
                co.aadharNoOfCoAllottee ||
                co.mobileOfCoAllottee || 
                co.emailOfCoAllottee || 
                co.stateOfCoAllottee || 
                co.cityOfCoAllottee ||
                co.pincodeOfCoAllottee
            ) {
                if (!co.nameOfCoAllottee) {
                    let nameErr = validateByType("name",co.nameOfCoAllottee);
                    newErrors[i].name = nameErr ? nameErr : "";                
                }
            }
        }
              
        const hasErrors = newErrors.some(err =>
                            Object.values(err).some(value => value !== "")
                            );
        if (hasErrors){
            setErrorsCA(newErrors);
            return false;
        }
        return true;
    };

    const validateParticularsFlat = () => {
        const newErrors = {};

        if (safeTrim(formData.projectName) === "")
            newErrors.projectNameError = "Please select project name"; 

        if (safeTrim(formData.wing) === "")
            newErrors.wingError = "Please select wing";    

        if (safeTrim(formData.flatNo) === "")
            newErrors.flatNoError = "Please select flat no";

        if (safeTrim(formData.soldRate) === "")
            newErrors.soldRateError = "Please enter sold rate";
        else if(formData.soldRate <= 0)
            newErrors.soldRateError = "Please enter sold rate greater than zero";
        
        if (safeTrim(formData.stampDutyPercent) === "")
            newErrors.stampDutyPercentError = "Please select stamp duty percentage";
        
        if (Object.values(newErrors).some(Boolean)){
           setErrors(prev => ({ ...prev, ...newErrors }));            
            return false;            
        }   
        
        return true;
    };

    const validateParking = () => {
        const newErrors = {};
        if (!formData.parking){
            newErrors.parkingError = "Please select parking slot";
        }
        
        if (Object.values(newErrors).some(Boolean)) {
            setErrors(prev => ({ ...prev, ...newErrors }));            
            return false;
        }             

        return true;
    };
    
    const validateConsideration = () => {
        const newErrors = {};

        if(safeTrim(formData.bookingAmount) === "")
            newErrors.bookingAmountError = "Booking amount is required";

        if(safeTrim(formData.paymentMode) === "")
            newErrors.paymentModeError = "Please select payment mode";

        if(formData.paymentMode === "Cheque" || formData.paymentMode === "Bank Transfer") {
            const value = safeTrim(formData.chequeTRN);
            const numValue = Number(value);
            if (value === "") {
                newErrors.chequeTRNError = "Please enter cheque no";
            }
            else if (isNaN(numValue)) {
                newErrors.chequeTRNError = "Cheque no must be a valid number";
            }
            else if (numValue <= 0) {
                newErrors.chequeTRNError = "Cheque no value should be greater than zero";
            }

            if(safeTrim(formData.chequeTRNDate) === "") {
                newErrors.chequeTRNDateError = "Please select Cheque / TRN date";
            }

            if(safeTrim(formData.bankName) === "") {
                newErrors.bankNameError = "Please select bank name";
            }

            if(safeTrim(formData.bankDetails) === "") {
                newErrors.bankDetailsError = "Bank details are required";
            }
        }
        if(Object.keys(newErrors).length > 0){
           setErrors(prev => ({ ...prev, ...newErrors }));            
            return false;            
        }
        return true;
    };

    const resetForm = () => {
        setFormData(initialFormData);

        setCoAllottees(initialCoAllottees);

        setAllotteeDocuments(initialAllotteeDocuments);

        setCoAllotteesDocuments(initialCoAllotteesDocuments);

        setErrors({});
    };

    // Helper functions
    const toNumber = (val, key) => {
        const num = Number(val);
        if (isNaN(num)) console.warn(`⚠️ ${key} is not a number, using 0`);
            return !isNaN(num) ? num : 0;
    };

    const toString = (val, key) => {
        if (!val) console.warn(`⚠️ ${key} is empty`);
            return val || "";
    };

    const toDate = (value) => {
        return value ? new Date(value).toISOString().split("T")[0] : null;
    };

    const splitFullName = (fullName = "") => {
        if (!fullName.trim()) {
            return { firstName: "", middleName: "", lastName: "" };
        }

        const nameParts = fullName.trim().split(/\s+/);

        return {
            firstName: nameParts[0] || "",
            middleName: nameParts.length > 2 
            ? nameParts.slice(1, -1).join(" ") 
            : "",
            lastName: nameParts.length > 1 
            ? nameParts[nameParts.length - 1] 
            : ""
        };
    };

    // Handler for  main allottee documents
    const handleAllotteeDocumentChange = (documentType, files) => {
        setAllotteeDocuments(prev => ({
            ...prev,
            [documentType]: [...(prev[documentType] || []), ...files]
        }));
    };

    // Handler for  co-allottee documents
    const handleCoAllotteeDocumentChange = (index, documentType, files) => {
        let i = index;
        
        setCoAllotteesDocuments(prev => {
        const updated = [...prev];

        // Ensure object exists for this index
        if (!updated[i]) {
            updated[i] = createEmptyCoAllotteeDocuments();
        }

        updated[i] = {
        ...updated[i],
        [documentType]: [
            ...(updated[i][documentType] || []),
            ...files
        ]
        };

        return updated;
    });
    };

    const handleRemoveCoAllottee = (index) => {
        if (coAllottees.length > 1) {
            setCoAllottees(prev => {
                const next = prev.filter((_, i) => i !== index);
                // adjust active index
                setActiveCoIndex(a => Math.max(0, Math.min(a, next.length - 1)));
                return next;
            });
            setCoAllotteesDocuments(prev => prev.filter((_, i) => i !== index));
        }
    };

    const handleCoAllotteeChange = (index, field, value) => {
        setCoAllottees(prev => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };
            return next;
        });

        setErrorsCA(prev => {
            const next = Array.isArray(prev) ? [...prev] : [];

            // clear all errors if name becomes empty
            if (field === "nameOfCoAllottee" && value.trim() === "") {
                next[index] = {};
                return next;
            }

            if (!next[index]) {
                next[index] = {};
            }

            const fieldMap = {
                dateOfBirthCoAllottee: "dob",
                occupationOfCoAllottee: "occupation",
                mobileOfCoAllottee: "mobileNo",
                aadharNoOfCoAllottee: "aadharNo",
                panNoOfCoAllottee: "panNo",
                emailOfCoAllottee: "email",
                stateOfCoAllottee: "state",
                cityOfCoAllottee: "city",
                pincodeOfCoAllottee: "pinCode",
                nameOfCoAllottee: "name"
            };

            const errorKey = fieldMap[field];

            if (errorKey) {
                delete next[index][errorKey];
            }

            return next;
        });
    };

    const sectionValidationMap = {
        0: validateForm,
        1: validateCoAllottees,
        2: validateParticularsFlat,
        3: validateParking,
        4: validateConsideration
    };

    const handleToggleSection = (index) => {
        const validateFn = sectionValidationMap[expandedSection];

        // ✅ Only validate when moving forward
        if (index > expandedSection) {
            if (validateFn && !validateFn()) return;
        }
        // ✅ Always allow backward navigation
        setExpandedSection(index);

        if (sections[index].label === "Personal Information") {
            setSelectedTab("personalInformation");

        } else if (sections[index].label === "Co-Allottees") {
            setSelectedTab("detailsOfCoAllottees");

        } else if (sections[index].label === "Particulars of Flat") {
            setSelectedTab("particularsOfFlat");
         
        } else if (sections[index].label === "Parking Details") {
            setSelectedTab("parkingDetails");

        } else if (sections[index].label === "Consideration") {
            setSelectedTab("consideration");      

        } else if (sections[index].label === "Documents") {
            setSelectedTab("documents");            
        }
    };

    //helper functions for mapping customers (allottee and co-allottee data) for API payload
    const mapCustomer = (data,isActive, lastUpdatedBy, alloteeTypeName,firstName, middleName, lastName) => ({
            firstName: firstName,
            middleName: middleName,
            lastName: lastName,
            dateOfBirth: new Date(data?.dateOfBirth).toISOString(), 
            panNo: toString(data.panNo),
            aadharNo: toNumber(data.aadharNo),
            phone: toNumber(data.mobileNo),
            alternateNo: toNumber(data.alternateMobileNo),
            whatsapp: toNumber(data.whatsAppNo),
            email: toString(data.emailId),
            address: toString(data.address),
            city: toString(data.City),
            state: toString(data.State),
            pinCode: toNumber(data.PinCode),
            occupation: toString(data.occupation),
            isActive: isActive,
            lastUpdatedBy: toString(lastUpdatedBy),
            alloteeTypeName: toString(alloteeTypeName)
    });

    const mapCustomerCoallottee = (data,isActive, lastUpdatedBy, alloteeTypeName,firstNameCA, middleNameCA, lastNameCA) => ({
            firstName: firstNameCA,
            middleName: middleNameCA,
            lastName: lastNameCA,
            dateOfBirth: new Date(data?.dateOfBirthCoAllottee).toISOString(),
            panNo: toString(data.panNoOfCoAllottee),
            aadharNo: toNumber(data.aadharNoOfCoAllottee),
            alternateNo: "",
            whatsapp: "",
            phone: toNumber(data.mobileOfCoAllottee),
            email: toString(data.emailOfCoAllottee),
            city: toString(data.cityOfCoAllottee),
            state: toString(data.stateOfCoAllottee),
            pinCode: toNumber(data.pincodeOfCoAllottee),
            occupation: toString(data.occupationOfCoAllottee),
            isActive: isActive,
            lastUpdatedBy: toString(lastUpdatedBy),
            alloteeTypeName: toString(alloteeTypeName)
    });

    const buildPayload = () => {
            
        let bookingDate = new Date(formData?.dateOfFlatBooking).toISOString();
        
        const { firstName, middleName, lastName } = splitFullName(formData.nameOfAllottee);
                
        const primaryCustomer = mapCustomer(
            formData,
            true,
            session.id,
            "Allotee",
            firstName,
            middleName,
            lastName
        );
        
        const coCustomers = coAllottees
            .filter(c => c.nameOfCoAllottee?.trim() !== "") //check if data is not empty and map each co-allottee
            .map(c => {
                const { firstName, middleName, lastName } = splitFullName(c.nameOfCoAllottee); 
                return mapCustomerCoallottee(
                    c,
                    true,
                    session.id,
                    "Coallotee",
                    firstName,
                    middleName,
                    lastName
                );
        });
        
        //final payload
        return {            
            bookingId : editBookId ? editBookId : "",           
            enquiryId: toNumber(formData?.enquiryId),
            bookingDate: bookingDate,
            bookingAmount: toNumber(formData.bookingAmount),
            paymentMode: toString(formData.paymentMode),
            bankName: formData.paymentMode !== "Cash" ? toString(formData?.bankName) : "",
            branchName: formData.paymentMode !== "Cash" ? toString(formData?.bankDetails) : "",
            chequeNo: formData.paymentMode !== "Cash" ? toString(formData?.chequeTRN) : "",
            chequeDate: formData.paymentMode !== "Cash" ? new Date(formData?.chequeTRNDate).toISOString() : "",
            lastUpdatedBy: toString(session?.id),
            propertyId: toNumber(formData?.projectName),
            sectionId: toNumber(formData.wing),
            unitId: toNumber(formData.flatNo),
            parkingId: toNumber(formData?.parking),
            finalSquareFtRate: toNumber(formData.soldRate),
            agreementCost: toNumber(formData.totalConsideration),
            stampDuty: toNumber(formData.stampDuty),
            registrationFees: toNumber(formData.registrationFee),
            gstAmount: toNumber(formData.gstAmount),
            fundingType: editBookingData?.fundingType ? editBookingData?.fundingType : null,
            customers: [
                primaryCustomer,
                ...coCustomers
            ]
        };
    }
    
    const documentTypeMap = {
        panCard: "Pan",
        aadhaarCard: "Aadhar",
        marriageCertificate: "MarriageCertificate",
        passportPhoto: "Photo",
        otherDocuments: "Other",

        panCardCoAllottee: "Pan",
        adhaarCardCoAllottee: "Aadhar",
        marriageCertificateCoAllottee: "MarriageCertificate",
        passportPhotoCoAllottee: "Photo",
        otherDocumentsCoAllottee: "Other"
    };

    const uploadDocuments = async (      
        customerId,
        documentType,
        file
        ) => {
        const formDataUpload = new FormData();

        formDataUpload.append("CustomerId", customerId);
        formDataUpload.append("DocumentType", documentType);
        formDataUpload.append("File", file);
        
        try {
            
            const response = await uploadDocumentAPI(formDataUpload);

            return response.data;
        } catch (error) {
            console.error("Upload failed:", error);
            throw error;
        }
    };

    //handle document upload
    const handleSubmitDocuments = async () => {     
        //booking is submitted
        if (!bookingId && !editBookId) {
            toast.error("Booking not created yet..Please save booking first then upload documents!");
            return;
        }        
        
        try {
        setLoading(true);
        const uploadPromises = [];
        const allotteeCustomerId = customerIds[0];

            //allottee upload documents
            for (const key in allotteeDocuments) {
                const files = allotteeDocuments[key];
                    //used for loop because each key contains array of files
                    for (const file of files) {
                        uploadPromises.push(
                            uploadDocuments(
                                allotteeCustomerId,
                                documentTypeMap[key],
                                file
                            )
                        );
                }
            }
            //co-allottee upload documents
            for (let i = 0; i < coAllotteesDocuments.length; i++) {
                const coCustomerId = customerIds[i + 1]; // shift by 1
                const coDocs = coAllotteesDocuments[i];

                for (const key in coDocs) {
                    const files = coDocs[key];

                    for (const file of files) {
                        uploadPromises.push(
                            uploadDocuments(
                                coCustomerId,
                                documentTypeMap[key],
                                file
                            )
                        );
                    }
                }
            } 
            if (uploadPromises.length === 0) {
                toast.info("Please select documents to upload");
                return;
            }
            const results = await Promise.allSettled(uploadPromises);
            const hasError = results.some(r => r.status === "rejected");

            if (hasError) {
                toast.error("Some documents failed to upload");
            } else {
                toast.success("All documents uploaded successfully");
            }
        } catch (error) {
            console.error(error);
            toast.error("Document upload failed");
        } finally {
            setLoading(false);
        }
    };

    //handle form submit
    const handleSubmit = async () => {
        
        if (!validateForm() || !validateCoAllottees() || !validateParticularsFlat() || !validateParking() || !validateConsideration()) {
            toast.error("Please fill all required fields!");
            return;
        }
       
        //add booking API call     
        const payload = buildPayload(); 
        
        try {
            setLoading(true);
            const result = await addBookingAPI(payload); 
            const bookingId = result.data.bookingId;
            const customerIds = result.data.customerIds;
            dispatch(setBookingData({
                    bookingId: bookingId,
                    customerIds: customerIds
            })); //store booking id in redux
            const message = editBookId ? "Booking updated successfully" : result.message;                       
            toast.success(message);
        } catch (error) {
            console.error(error);
            toast.error("Error submitting booking.");
        }
        finally {
            setLoading(false); 
        }
    };
    
    // --- Section navigation helpers (Prev / Next) ---
    const totalSections = sections.length;
    const goToSection = (index) => {
        if (index < 0 || index >= totalSections) return;
        handleToggleSection(index);
    };    

    const goToNextSection = async () => {
        // validate before moving to next
        switch(expandedSection){
            case 0:
                // Step 1: Validate
                if (!validateForm()) return;                 
                else goToSection(expandedSection + 1);
                return;

            case 1: // Co-allottees (validation)
                    // Step 2: Move to next tab
                    if(!validateCoAllottees()) return;
                    else goToSection(expandedSection + 1);                
                    return;
                
            case 2:
                if (!validateParticularsFlat()) return; 
                else goToSection(expandedSection + 1);
                return;

            case 3: // Parking Details
                if (!validateParking()) return;
                else goToSection(expandedSection + 1);
                return;

            case 4:
                if (!validateConsideration()) return; 
                else handleSubmit();
                return;

            default:
                return;
        }           
    };

    const goToPrevSection = () => {
        goToSection(expandedSection - 1);
    };
   
    //Form field definitions
    const personalInformationForm = {
        input: [
                {   name: "enquiryId",  
                    label: "Enquiry No", 
                    type: "selectbox", 
                    placeholder: "Search Enquiry ID OR Name",
                    class: "half-width",
                    selectedOptionList: enquiryAssetTypeList,                                       
                    onChange: (selectedOption) => handleEnquirySelect(selectedOption), 
                    value: formData.enquiryId || editBookingData?.enquiry?.id || null,
                    errorMsg: errors.enquiryIdError, 
                    required: "*",
                    disabled: !!editBookId
                },                
                {   name: "sourceName",
                    label: "Source Name", 
                    type: "input", 
                    value: formData.sourceName,
                    onChange: (e) => handleInputChange("sourceName", e.target.value) ,
                    errorMsg: errors.nameError,
                    class: "half-width",
                    disabled: true
                },
                {   name: "dateOfFlatBooking", 
                    label: "Date Of Flat Booking", 
                    type: "date", 
                    maxDate: false,
                    value: formData.dateOfFlatBooking ? new Date(formData.dateOfFlatBooking) : null,
                    onChange: (date) => handleInputChange("dateOfFlatBooking", date ? date.toISOString() : ""),
                    errorMsg: errors.dateOfFlatBookingError,         
                    required: "*",
                    class: "half-width"
                },
                {   name: "nameOfAllottee", 
                    label: "Name Of Allottee", 
                    type: "input",
                    value: formData.nameOfAllottee,
                    onChange: (e) => handleInputChange("nameOfAllottee", e.target.value),
                    errorMsg: errors.nameOfAllotteeError, 
                    required: "*",
                    class: "half-width" 
                },
                {   name: "dateOfBirth", 
                    label: "Date Of Birth", 
                    type: "date", 
                    maxDate: true,
                    value: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null,
                    onChange: (date) => handleInputChange("dateOfBirth", date ? date.toISOString() : ""),
                    errorMsg: errors.dateOfBirthError,                    
                    required: "*",
                    class: "half-width"
                },
                { 
                    name: "occupation", 
                    label: "Occupation", 
                    type: "selectbox", 
                    placeholder: "Search Occupation",
                    class: "half-width",
                    selectedOptionList: OCCUPATION_LIST,
                    onChange: (selectedOption) => handleSelectChange("occupation", selectedOption ? selectedOption.value : null, true,"occupation"),
                    value: formData.occupation || null,
                    errorMsg: errors.occupationError,
                    required: "*" 
                },
                { 
                    name: "panNo", 
                    label: "PAN", 
                    type: "input",
                    value: formData.panNo,
                    onChange: (e) => handleInputChange("panNo", e.target.value.toUpperCase()),
                    errorMsg: errors.panNoError, 
                    required: "*", 
                    max: 10,
                    class: "half-width" 
                },
                {   name: "aadharNo", 
                    label: "Aadhar No", 
                    type: "input", 
                    value: formData.aadharNo,
                    onChange: (e) => handleInputChange("aadharNo", e.target.value),
                    errorMsg: errors.aadharNoError,
                    required: "*", 
                    max: 12,
                    class: "half-width" 
                },
                {   
                    name: "mobileNo", 
                    label: "Mobile No", 
                    type: "input", 
                    value: formData.mobileNo,
                    onChange: (e) => handleInputChange("mobileNo", e.target.value),
                    errorMsg: errors.mobileNoError,
                    required: "*", 
                    max: 10,
                    class: "half-width" 
                },
                { 
                    name: "alternateMobileNo", 
                    label: "Alternate Mobile No", 
                    type: "input", 
                    value: formData.alternateMobileNo,
                    onChange: (e) => handleInputChange("alternateMobileNo", e.target.value),
                    errorMsg: errors.alternateMobileNoError,
                    max: 10,
                    class: "half-width"
                },
                { 
                    name: "whatsAppNo", 
                    label: "WhatsApp No.", 
                    type: "input", 
                    value: formData.whatsAppNo,
                    onChange: (e) => handleInputChange("whatsAppNo", e.target.value),
                    errorMsg: errors.whatsAppNoError,
                    required: "*", 
                    max: 10,
                    class: "half-width" 
                },
                { 
                    name: "emailId", 
                    label: "Email ID", 
                    type: "input", 
                    value: formData.emailId,
                    onChange: (e) => handleInputChange("emailId", e.target.value),
                    errorMsg: errors.emailIdError,
                    required: "*",
                    class: "half-width"
                },
                { 
                    name: "State", 
                    label: "State", 
                    type: "input",
                    value: formData.State,
                    onChange: (e) => handleInputChange("State", e.target.value),
                    errorMsg: errors.StateError, 
                    required: "*",
                    class: "half-width" 
                },
                { 
                    name: "City", 
                    label: "City", 
                    type: "input",
                    value: formData.City,
                    onChange: (e) => handleInputChange("City", e.target.value),
                    errorMsg: errors.CityError, 
                    required: "*",
                    class: "half-width" 
                },                
                { 
                    name: "PinCode", 
                    label: "Pin Code", 
                    type: "input",
                    value: formData.PinCode,
                    onChange: (e) => handleInputChange("PinCode", e.target.value),
                    errorMsg: errors.PinCodeError, 
                    required: "*",
                    class: "half-width" 
                },
                { 
                    name: "address", 
                    label: "Address", 
                    type: "input",
                    value: formData.address,
                    onChange: (e) => handleInputChange("address", e.target.value),
                    errorMsg: errors.addressError, 
                    required: "*",
                    class: "half-width" 
                }
            ],
            button: [
            {
                type: "secondary",
                label: "Previous",
                onClick: goToPrevSection,
                disabled: expandedSection === 0
            },
            { 
                type: "secondary", 
                label: "Next", 
                onClick: goToNextSection, 
                disabled: expandedSection === sections.length - 1 
            }
        ]
    };
    // Build a form descriptor for a specific co-allottee (by index)
    const buildCoAllotteeForm = (c, idx) => ({
        input: [
            {
                name: "nameOfCoAllottee",
                label: "Name",
                type: "input",
                value: c?.nameOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx, "nameOfCoAllottee", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: errorsCA[idx]?.name || ""
            },
            {
                name: "dateOfBirthCoAllottee",
                label: "Date Of Birth",
                type: "date",
                maxDate: true,
                value: c?.dateOfBirthCoAllottee ? new Date(c.dateOfBirthCoAllottee) : null,
                onChange: (date) => handleCoAllotteeChange(idx, "dateOfBirthCoAllottee", date ? date.toISOString() : ""),
                class: "half-width",
                errorMsg: errorsCA[idx]?.dob || ""
            },
            {
                name: "occupationOfCoAllottee", 
                label: "Occupation", 
                type: "selectbox", 
                placeholder: "Search Occupation",
                class: "half-width",
                selectedOptionList: OCCUPATION_LIST,
                onChange: (selectedOption) => handleCoAllotteeChange(idx,"occupationOfCoAllottee", selectedOption ? selectedOption.value : null),
                value: c?.occupationOfCoAllottee || null,
                errorMsg: errorsCA[idx]?.occupation || ""
            },
            {
                name: "panNoOfCoAllottee",
                label: "PAN",
                type: "input",
                value: c?.panNoOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx, "panNoOfCoAllottee", e.target ? e.target.value.toUpperCase() : e),
                max: 10,
                class: "half-width",
                errorMsg: errorsCA[idx]?.panNo || ""
            },
            {
                name: "aadharNoOfCoAllottee",
                label: "Aadhar No.",
                type: "input",
                value: c?.aadharNoOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx, "aadharNoOfCoAllottee", e.target ? e.target.value : e),
                max: 12,
                class: "half-width",
                errorMsg: errorsCA[idx]?.aadharNo || ""
            },
            {   
                name: "mobileOfCoAllottee", 
                label: "Mobile No.", 
                type: "input", 
                value: c?.mobileOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx,"mobileOfCoAllottee", e.target ? e.target.value : e),
                max: 10,
                class: "half-width",
                errorMsg: errorsCA[idx]?.mobileNo || ""
            },
            {   
                name: "emailOfCoAllottee", 
                label: "Email", 
                type: "input", 
                value: c?.emailOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx,"emailOfCoAllottee", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: errorsCA[idx]?.email || ""
            },
            {   
                name: "stateOfCoAllottee", 
                label: "State", 
                type: "input", 
                value: c?.stateOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx,"stateOfCoAllottee", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: errorsCA[idx]?.state || ""
            },
            {
                name: "cityOfCoAllottee",
                label: "City",
                type: "input",
                value: c?.cityOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx, "cityOfCoAllottee", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: errorsCA[idx]?.city || ""               
            },            
            {   
                name: "pincodeOfCoAllottee", 
                label: "Pincode", 
                type: "input", 
                value: c?.pincodeOfCoAllottee || "",
                onChange: (e) => handleCoAllotteeChange(idx,"pincodeOfCoAllottee", e.target ? e.target.value : e),
                class: "half-width",
                errorMsg: errorsCA[idx]?.pinCode || ""
            }            
        ]        
    });

    const buildCoAllotteeDocumentsForm = (p, idx) => ({
        input: [
            {
                name: "panCardCoAllottee",
                label: "PAN Card",
                type: "fileupload",
                fileName: Array.isArray(coAllotteesDocuments)
                ? coAllotteesDocuments[idx]?.panCardCoAllottee ?? []
                : [],
                fileChange: (e) => handleCoAllotteeDocumentChange(idx, 'panCardCoAllottee', Array.from(e.target.files)),
                onDrop: (ev) => { ev.preventDefault(); handleCoAllotteeDocumentChange(idx, 'panCardCoAllottee', Array.from(ev.dataTransfer?.files || []))},
                class: "half-width"
            },
            {
                name: "adhaarCardCoAllottee",
                label: "Aadhaar Card",
                type: "fileupload",
                fileName: coAllotteesDocuments[idx]?.adhaarCardCoAllottee || [],
                fileChange: (e) => handleCoAllotteeDocumentChange(idx, 'adhaarCardCoAllottee', Array.from(e.target.files)),
                onDrop: (ev) => { ev.preventDefault(); handleCoAllotteeDocumentChange(idx, 'adhaarCardCoAllottee', Array.from(ev.dataTransfer?.files || []))},
                class: "half-width"
            },
            {
                name: "marriageCertificateCoAllottee",
                label: "Marriage Certificate",
                type: "fileupload",
                fileName: coAllotteesDocuments[idx]?.marriageCertificateCoAllottee || [],
                fileChange: (e) => handleCoAllotteeDocumentChange(idx, 'marriageCertificateCoAllottee', Array.from(e.target.files)),
                onDrop: (ev) => { ev.preventDefault(); handleCoAllotteeDocumentChange(idx, 'marriageCertificateCoAllottee', Array.from(ev.dataTransfer?.files || []))},
                class: "half-width"
            },
            {
                name: "passportPhotoCoAllottee",
                label: "Passport Photo",
                type: "fileupload",
                fileName: coAllotteesDocuments[idx]?.passportPhotoCoAllottee || [],
                fileChange: (e) => handleCoAllotteeDocumentChange(idx, 'passportPhotoCoAllottee', Array.from(e.target.files)),
                onDrop: (ev) => { ev.preventDefault(); handleCoAllotteeDocumentChange(idx, 'passportPhotoCoAllottee', Array.from(ev.dataTransfer?.files || []))},
                class: "half-width"
            },
            {
                name: "otherDocumentsCoAllottee",
                label: "Other Documents",
                type: "fileupload",
                fileName: coAllotteesDocuments[idx]?.otherDocumentsCoAllottee || [],
                fileChange: (e) => handleCoAllotteeDocumentChange(idx, 'otherDocumentsCoAllottee', Array.from(e.target.files)),
                onDrop: (ev) => { ev.preventDefault(); handleCoAllotteeDocumentChange(idx, 'otherDocumentsCoAllottee', Array.from(ev.dataTransfer?.files || []))},
                class: "half-width"
            }
        ]        
    });

    const particularsOfFlatForm = {
        input: [
                {   name: "projectName", 
                    label: "Project Name", 
                    type: "selectbox", 
                    placeholder: "Search Project Name",
                    class: "half-width",
                    selectedOptionList: projectAssetTypeList,                    
                    onChange: (selectedOption) => handleSelectChange("projectName", selectedOption ? selectedOption.value : null, true, "project name"), 
                    onInputChange: (searchText) => {
                        setProjectSearch(searchText);
                    },
                    value: formData.projectName || "",
                    errorMsg: errors.projectNameError, 
                    required: "*" 
                },
                {   name: "wing",  
                    label: "Wing",
                    type: "selectbox", 
                    placeholder: "Search Wing Name",
                    class: "half-width",
                    selectedOptionList: wingAssetTypeList,                    
                    onChange: (selectedOption) => handleSelectChange("wing", selectedOption ? selectedOption.value : null, true, "wing"), 
                    errorMsg: errors.wingError, 
                    value: formData.wing || "",
                    required: "*" 
                },
                {   name: "flatNo", 
                    label: "Flat No.", 
                    type: "selectbox", 
                    placeholder: "Search Flat Number",
                    class: "half-width",
                    selectedOptionList: flatAssetTypeList, 
                    onChange: (selectedOption) => handleUnitChange(selectedOption ? selectedOption.value : null), 
                    errorMsg: errors.flatNoError, 
                    value: formData.flatNo || "",
                    required: "*" 
                },
                {   name: "carpetArea",  
                    label: "Carpet Area", 
                    type: "input",
                    class: "half-width",
                    placeholder: "Auto-filled based on selected flat no",
                    value: formData.carpetArea || "",
                    disabled: true
                },
                {   name: "superBuiltUpArea",  
                    label: "Super BuiltUp Area", 
                    type: "input",
                    class: "half-width",
                    placeholder: "Auto-filled based on selected flat no",
                    value: formData.superBuiltUpArea || "",
                    disabled: true
                },
                {   name: "type", 
                    label: "Type", 
                    type: "input",
                    class: "half-width",
                    placeholder: "Auto-filled based on selected flat no",                     
                    value: formData.type || "",
                    disabled: true
                },
                {   name: "floor",  
                    label: "Floor", 
                    type: "input", 
                    class: "half-width",
                    placeholder: "Auto-filled based on selected flat no",                      
                    value: formData.floor || "",
                    disabled: true
                },
                {   name: "soldRate", 
                    label: "Sold Rate", 
                    type: "number",
                    min: 0,
                    onChange: (e) => handleInputChange("soldRate", e.target.value), 
                    errorMsg: errors.soldRateError, 
                    value: formData.soldRate,
                    required: "*",
                    class: "half-width" 
                },
                {   name: "enclosedBalcony",  
                    label: "Enclosed Balcony", 
                    type: "input", 
                    placeholder: "Auto-filled based on selected flat no",
                    class: "half-width",
                    value: formData.enclosedBalcony || "",
                    disabled: true
                },
                {   name: "openBalcony",  
                    label: "Open Balcony", 
                    type: "input", 
                    placeholder: "Auto-filled based on selected flat no",
                    class: "half-width", 
                    value: formData.openBalcony || "",
                    disabled: true
                },
                {
                    name: "stampDutyPercent",
                    label: "Stamp Duty Percentage",
                    type: "selectbox", 
                    placeholder: "Search Stamp Duty Percentage",
                    class: "half-width",
                    selectedOptionList: STAMP_DUTY_PERCENT,
                    onChange: (selectedOption) => handleSelectChange("stampDutyPercent", selectedOption ? selectedOption.value : null, true, "stamp duty percentage"), 
                    value: formData.stampDutyPercent || "",                    
                    required: "*",
                    errorMsg: errors.stampDutyPercentError                    
                },
                {   name: "terrace", 
                    label: "Terrace", 
                    type: "input", 
                    placeholder: "Auto-filled based on selected flat no",
                    class: "half-width",
                    value: formData.terrace || "",
                    disabled: true 
                }
            ],
            button: [
            {
                type: "secondary",
                label: "Previous",
                onClick: goToPrevSection,
                disabled: expandedSection === 0
            },
            { 
                type: "secondary", 
                label: "Next", 
                onClick: goToNextSection, 
                disabled: expandedSection === sections.length - 1 
            }
        ]
    };

    const parkingDetailsForm = {
        input: [
                    {   name: "parking",  
                        label: "Parking Slots",
                        type: "selectbox", 
                        placeholder: "Search parking slots",
                        class: "half-width",
                        selectedOptionList: parkingAssetTypeList, 
                        onChange: (selectedOption) => handleParkingChange(selectedOption ? selectedOption.value : null),
                        value: formData.parking || null,
                        errorMsg: errors.parkingError,
                        required: "*"
                    }, 
                    {
                        name: "parkingDimensions",
                        label: "Parking Dimensions",
                        type: "input",
                        value: formData.parkingDimensions,
                        onChange: (e) => handleInputChange("parkingDimensions", e.target.value),
                        class: "half-width",
                        disabled: true
                    },
                    {
                        name: "parkingArea",
                        label: "Parking Area",
                        type: "input",
                        value: formData.parkingArea,
                        onChange: (e) => handleInputChange("parkingArea", e.target.value),
                        class: "half-width",
                        disabled: true
                    }
        ],
        button: [
                    {
                        type: "secondary",
                        label: "Previous",
                        onClick: goToPrevSection,
                        disabled: expandedSection === 0
                    },
                    { 
                        type: "secondary", 
                        label: "Next", 
                        onClick: goToNextSection, 
                        disabled: expandedSection === sections.length - 1 
                    }
        ]
    };

    const considerationForm = {
        input: [
                {   name: "totalConsideration",
                    label: "Total Consideration",
                    type: "number",
                    value: formData.totalConsideration,
                    placeholder: "Agreement value auto calculated",
                    disabled: true,
                    class: "half-width"       
                },
                {   name: "bookingAmount",
                    label: "Booking Amount",
                    type: "number",
                    onChange: (e) => handleInputChange("bookingAmount", e.target.value),                    
                    value: formData.bookingAmount,
                    placeholder: "Advance Payment",
                    required: "*",
                    errorMsg: errors.bookingAmount,
                    class: "half-width"
                },
                {   name: "stampDuty",
                    label: "Stamp Duty",
                    type: "number",
                    placeholder: "(Auto Calculated)",
                    value: formData.stampDuty,
                    disabled: true,
                    class: "half-width"      
                },
                {   name: "registrationFee",
                    label: "Registration Fee",
                    type: "number",
                    value: formData.registrationFee,
                    placeholder: "(Auto Calculated)",
                    disabled: true,
                    class: "half-width"       
                },
                {   name: "gstAmount",
                    label: "GST Amount",
                    type: "number",
                    value: formData.gstAmount,
                    placeholder: "(Auto Calculated)",
                    disabled: true,
                    class: "half-width"       
                },
                {       
                    name: "paymentMode",  
                    label: "Payment Mode", 
                    type: "selectbox",
                    placeholder: "Search Payment Mode",
                    class: "half-width",
                    selectedOptionList: PAYMENT_MODE,
                    onChange: (selectedOption) => handleSelectChange("paymentMode", selectedOption ? selectedOption.value : null, true,"payment mode"), 
                    value: formData.paymentMode || null,
                    required: "*",
                    errorMsg: errors.paymentModeError
                },
                {
                    name: "chequeTRN",
                    label: "Cheque No",
                    type: "input",
                    value: formData.chequeTRN ? formData.chequeTRN : "",
                    onChange: (e) => handleInputChange("chequeTRN", e.target.value),
                    showInput: (formData.paymentMode === "Cheque" || formData.paymentMode === "Bank Transfer") ? true : false,
                    errorMsg: errors.chequeTRNError,
                    class: "half-width"
                },
                {   name: "chequeTRNDate", 
                    label: "Cheque/TRN Date", 
                    type: "date", 
                    value: formData.chequeTRNDate ? new Date(formData.chequeTRNDate) : null,
                    onChange: (date) => handleInputChange("chequeTRNDate", date ? date?.toISOString() : ""),
                    showInput: (formData.paymentMode === "Cheque" || formData.paymentMode === "Bank Transfer") ? true : false,
                    errorMsg: errors.chequeTRNDateError,
                    class: "half-width"        
                },
                {       
                    name: "bankName",  
                    label: "Bank Name", 
                    type: "selectbox", 
                    placeholder: "Search Bank Name",
                    class: "half-width",
                    selectedOptionList: bankAssetTypeList,                     
                    onChange: (selectedOption) => handleSelectChange("bankName", selectedOption ? selectedOption.value : null, false, "bank name"), 
                    value: formData.bankName || null,
                    showInput: (formData.paymentMode === "Cheque" || formData.paymentMode === "Bank Transfer") ? true : false,
                    errorMsg: errors.bankNameError
                },
                {
                    name: "bankDetails",
                    label: "Bank Details",
                    type: "input",
                    value: formData.bankDetails,
                    onChange: (e) => handleInputChange("bankDetails", e.target.value),
                    showInput: (formData.paymentMode === "Cheque" || formData.paymentMode === "Bank Transfer") ? true : false,
                    errorMsg: errors.bankDetailsError,
                    class: "half-width"
                }
        ],
        button: [
                    {
                        type: "secondary",
                        label: "Previous",
                        onClick: goToPrevSection,
                        disabled: expandedSection === 0
                    },
                    { 
                        type: "primary", 
                        label: "Cancel", 
                        onClick: resetForm
                    },
                    {
                        type: "secondary",
                        label: "Submit",
                        onClick: handleSubmit,
                        disabled: loading
                    }
        ]
    };

    const documentsForm = {
        input: [
                { 
                    name: "panCard", 
                    label: "PAN Card", 
                    type: "fileupload",
                    fileName: allotteeDocuments.panCard,
                    fileChange: (e) => handleAllotteeDocumentChange('panCard',Array.from(e.target.files)),
                    onDrop: (e) => { e.preventDefault(); handleAllotteeDocumentChange('panCard', Array.from(e.dataTransfer?.files || [])); },
                    errorMsg: errors.panCardError,
                    class: "half-width"
                },
                { 
                    name: "adhaarCard", 
                    label: "Aadhar Card", 
                    type: "fileupload",
                    fileName: allotteeDocuments.aadhaarCard,
                    fileChange: (e) => handleAllotteeDocumentChange('aadhaarCard', Array.from(e.target.files)),
                    onDrop: (e) => { e.preventDefault(); handleAllotteeDocumentChange('aadhaarCard', Array.from(e.dataTransfer?.files || [])); },
                    errorMsg: errors.aadhaarCardError,
                    class: "half-width"
                },
                { 
                    name: "marriageCertificate", 
                    label: "Marriage Certificate", 
                    type: "fileupload",
                    fileName: allotteeDocuments.marriageCertificate,
                    fileChange: (e) => handleAllotteeDocumentChange('marriageCertificate', Array.from(e.target.files)),
                    onDrop: (e) => { e.preventDefault(); handleAllotteeDocumentChange('marriageCertificate', Array.from(e.dataTransfer?.files || [])); },
                    errorMsg: errors.marriageCertificateError,
                    class: "half-width"
                },
                { 
                    name: "passportPhoto", 
                    label: "Passport Photo", 
                    type: "fileupload",
                    fileName: allotteeDocuments.passportPhoto,
                    fileChange: (e) => handleAllotteeDocumentChange('passportPhoto', Array.from(e.target.files)),
                    onDrop: (e) => { e.preventDefault(); handleAllotteeDocumentChange('passportPhoto', Array.from(e.dataTransfer?.files || [])); },
                    errorMsg: errors.passportPhotoError,
                    class: "half-width"
                },
                { 
                    name: "otherDocuments", 
                    label: "Other Documents", 
                    type: "fileupload",
                    fileName: allotteeDocuments.otherDocuments,
                    fileChange: (e) => handleAllotteeDocumentChange('otherDocuments', Array.from(e.target.files)),
                    onDrop: (e) => { e.preventDefault(); handleAllotteeDocumentChange('otherDocuments', Array.from(e.dataTransfer?.files || [])); },
                    errorMsg: errors.otherDocumentsError,
                    class: "half-width"
                }
        ]
    };

    const formsByTab = {
        personalInformation: personalInformationForm,
        particularsOfFlat: particularsOfFlatForm,
        parkingDetails: parkingDetailsForm,
        consideration: considerationForm
    };
  
    return (       
        <>        
        <div className="container my-2" style={{ padding: "20px", position: "relative" }}>
            {loading && (  
            <Loader />            
        )}
            <h6 style={{ fontSize: "16px", marginBottom: "15px" }}>
            { editBookId ? "Edit Booking" : "Add Booking" }
            </h6>
            <div className="d-flex flex-column flex-md-row align-items-start align-items-md-center mb-3" style={{ justifyContent: "space-between", width: "100%" }}>
                <div className="d-flex flex-wrap">
           
                    {sections.map((section, index) => (
                        <div
                            key={index}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                backgroundColor: Constants.primaryColor,
                                padding: "8px",
                                borderRadius: "20px",
                                margin: "5px",
                                cursor: "pointer",
                                transition: "width 0.3s ease, background 0.3s ease",
                                width:
                                    expandedSection === index
                                        ? isMobile
                                            ? "180px"
                                            : "220px"
                                        : "50px",
                                minWidth: "50px",
                                overflow: "hidden",
                                whiteSpace: "nowrap",
                                fontSize: "14px",
                                justifyContent: "center",
                                textTransform: "none",
                                position: "relative",
                                background: Constants.primaryColor,
                                boxShadow:
                                    "inset 2px 2px 2px 0px rgba(255,255,255,.5), 7px 7px 20px 0px rgba(0,0,0,.1), 4px 4px 5px 0px rgba(0,0,0,.1)",
                            }}
                            onClick={() => handleToggleSection(index)}
                        >
                            {React.cloneElement(section.icon, {
                                style: {
                                    marginRight: expandedSection === index ? "8px" : "0",
                                    fontSize: isMobile
                                        ? "16px"
                                        : expandedSection === index
                                            ? "20px"
                                            : "20px",
                                    color: "#fff",
                                    transition: "font-size 0.3s ease",
                                },
                            })}

                            {expandedSection === index ? (
                                <span
                                    className="p-1 fw-bold"
                                    style={{
                                        color: "white",
                                        marginLeft: "5px",
                                        fontSize: "14px",
                                    }}
                                >
                                    {section.label}
                                </span>
                            ) : null}
                        </div>
                    ))}  
                </div>
            </div> 
        {/* Render form section based on selected tab */} 
        <div className="content-container mt-3">
            <div className="mt-3">
            {expandedSection === 1 ? (
                // Show co-allottees form
                <div>
                    {coAllottees.map((ca, index) => (
                    <React.Fragment key={ca.id}>
                    {/* Header */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                        <strong>{`Co-Allottee ${index+1} of ${coAllottees.length}`}</strong>
                        {/* Remove button only for non-first co-allottee */}
                            {index !== 0 && (
                                <button type="button" className="app-button app-primary" onClick={() => handleRemoveCoAllottee(index)}>
                                    Remove
                                </button>
                            )}
                    </div>
                        
                    {/* Co-Allottee Form */}
                        <InputFormCreator
                            coIndex={index} 
                            form={buildCoAllotteeForm(ca, index)}
                            onSubmit={handleSubmit}
                        />
                        </React.Fragment>
                    ))}

                        {/* PREVIOUS, NEXT AND ADD ANOTHER CO-ALLOTTEE BUTTONS — ONLY ON FIRST CO-ALLOTTEE */}
                                
                                <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                                    <button
                                    type="button"
                                    className="app-button app-secondary"
                                    onClick={goToPrevSection}
                                    >
                                    Previous
                                    </button>

                                    <button
                                    type="button"
                                    className="app-button app-secondary"
                                    onClick={goToNextSection}
                                    >
                                    Next
                                    </button>

                                    <button
                                    type="button"
                                    className="app-button app-primary"
                                    onClick={handleAddCoAllottee}
                                    >
                                    + Add Another Co-Allottee
                                    </button>
                                </div>
                                
                </div>
                
                ) : (
                    <InputFormCreator key={selectedTab} form={formsByTab[selectedTab]} onSubmit={handleSubmit} />
            )}                    
            </div>
            
            </div>

            {/* Render documents section based on selected tab */} 
            <div className="content-container mt-1">
                
                {expandedSection === 5 ? (
                    // Show allottee and co-allottees documents form
                    <div>                                              
                            {/* Header */}
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <strong>{`Documents of Allottee: ${formData?.nameOfAllottee}`}</strong>                                
                            </div>

                            {/* Allottee Documents Form */}
                            <InputFormCreator
                                form={documentsForm}
                                onSubmit={handleSubmit}
                            />                       
                
                        {/* Show co-allottee documents form */}
                        {coAllottees?.length > 0 && coAllottees?.map((ca, index) => (
                            <React.Fragment key={ca.id || index}>
                                {/* Header */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                    <strong>
                                        Documents of
                                        {ca?.nameOfCoAllottee ? ' Co-Allottee: ' + ca?.nameOfCoAllottee : ` Co-Allottee: ${index + 1}`}
                                    </strong>                              
                                </div>

                                {/* Co-Allottee Details Form */}
                                <InputFormCreator
                                    paIndex={index} 
                                    form={buildCoAllotteeDocumentsForm(ca, index)}
                                    onSubmit={handleSubmit}
                                />
                            </React.Fragment>
                        ))}
    
                                    <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                                        <button
                                        type="button"
                                        className="app-button app-secondary"
                                        onClick={goToPrevSection}
                                        >
                                        Previous
                                        </button>
    
                                        <button
                                        type="button"
                                        className="app-button app-secondary"
                                        onClick={handleSubmitDocuments}
                                        disabled={loading}
                                        >
                                        Submit Documents
                                        </button>
                                    </div>                                    
                    </div>                    
                    ) : (<></>)
                }                    
                                
            </div>
        </div>
        </>
        
    );
};
export default AddNewBooking;
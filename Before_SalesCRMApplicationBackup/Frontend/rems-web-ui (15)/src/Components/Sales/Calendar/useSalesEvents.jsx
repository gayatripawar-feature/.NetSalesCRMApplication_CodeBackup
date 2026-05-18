import { useEffect, useState } from "react";
import { getEnquiriesAPI, getLeadsAPI } from "../../BaseCommunication/action.jsx";
const useSalesEvents = () => {
    const [events, setEvents] = useState([]);
    const parseJSON = async (response) => {
        const text = await response.text();
        try {
            return JSON.parse(text);
        } catch {
            console.error("Invalid JSON:", text);
            return null;
        }
    };
    const fetchEvents = async () => {
        try {
            const [enquiryRes, leadsRes] = await Promise.all([
                getEnquiriesAPI(1, 20000, "", ""),
                getLeadsAPI(1, 20000, "", "")
            ]);
            const enquiryData = enquiryRes ? await parseJSON(enquiryRes) : null;
            const leadsData = leadsRes ? await parseJSON(leadsRes) : null;
            let finalEvents = [];
            // ENQUIRIES 
            if (enquiryData?.pagedRecords?.length) {
                enquiryData.pagedRecords.forEach((enq) => {
                    enq.enquiryEnagagements?.forEach((e) => {
                        if (e.nextFollowUpDate) {
                            finalEvents.push({
                                title: `Visit Follow-up - ${enq.name}`,
                                date: e.nextFollowUpDate.split("T")[0],
                                type: "Visit_FOLLOWUP"
                            });
                        }
                        if (e.nextVisitScheduledDate) {
                            finalEvents.push({
                                title: `Visit Scheduled- ${enq.name}`,
                                date: e.nextVisitScheduledDate.split("T")[0],
                                type: "VISIT Scheduled"
                            });
                        }
                    });
                });
            }
            // LEADS 
            if (leadsData?.pagedRecords?.length) {
                leadsData.pagedRecords.forEach((lead) => {
                    lead.leadEnagagements?.forEach((e) => {
                        if (e.nextFollowUpDate) {
                            finalEvents.push({
                                title: `Lead Follow-up - ${lead.name}`,
                                date: e.nextFollowUpDate.split("T")[0],
                                type: "LEAD_FOLLOWUP"
                            });
                        }
                        if (e.nextVisitScheduledDate) {
                            finalEvents.push({
                                title: `Lead Visit - ${lead.name}`,
                                date: e.nextVisitScheduledDate.split("T")[0],
                                type: "LEAD_VISIT"
                            });
                        }
                    });
                });
            }

            const uniqueEvents = Array.from(
                new Map(
                    finalEvents.map(e => [`${e.type}-${e.title}-${e.date}`, e])
                ).values()
            );
            setEvents(uniqueEvents);
        } catch (err) {
            console.error("Error fetching sales events:", err);
        }
    };
    useEffect(() => {
        fetchEvents();
    }, []);

    return { events };
};

export default useSalesEvents;

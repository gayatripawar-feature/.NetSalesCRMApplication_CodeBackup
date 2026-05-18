import React, { useState } from 'react';
import { MdEvent } from "react-icons/md";
import { MdSchedule } from "react-icons/md";

const Events = ({
    events = [],
    selected,
    selectedDate
}) => {
    const [showAllUpcoming, setShowAllUpcoming] = useState(false);
    if (!selected || !selectedDate) return null;
    const todayEvents = events.filter(event => {
        const eventDate = new Date(event.date + "T00:00:00");
        return eventDate.toDateString() === selected.toDateString();
    });
    const upcomingEvents = events.filter(event => {
        const eventDate = new Date(event.date + "T00:00:00");
        return eventDate > selected;
    });
    const displayedUpcoming = showAllUpcoming
        ? upcomingEvents
        : upcomingEvents.slice(0, 3);
    return (
        <div className='w-100'>
            <div className="events-panel">
                <div className="d-flex justify-content-between align-items-center">
                    <h4 className='events-header'><MdSchedule className="me-2" /> Upcoming Events</h4>
                    {upcomingEvents.length > 3 && (
                        <button
                            className=" show-more-btn"
                            onClick={() => setShowAllUpcoming(p => !p)}
                        >
                            {showAllUpcoming ? 'Show Less ▲' : 'Show More ▼'}
                        </button>
                    )}
                </div>
                <ul>
                    {displayedUpcoming.length
                        ? displayedUpcoming.map((event, i) => (
                            <li key={i}>
                                {event.title} - {event.date}
                            </li>
                        ))
                        : <li className="text-muted">No upcoming events</li>
                    }
                </ul>
                <h4 className="mt-3"><MdEvent className="me-2" /> Events for {selectedDate.toDateString()}</h4>
                <ul>
                    {todayEvents.length
                        ? todayEvents.map((event, i) => (
                            <li key={i}>
                                {event.title} - {event.date}
                            </li>
                        ))
                        : <li className="text-muted">No events scheduled</li>
                    }
                </ul>
            </div>

        </div >
    );
};

export default Events;

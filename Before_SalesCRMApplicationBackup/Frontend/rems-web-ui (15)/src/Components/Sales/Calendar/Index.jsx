import React, { useState, useEffect } from 'react';
import Calendar from './Calendar';
import Events from './Events';
import "./index.css";
import useSalesEvents from './useSalesEvents';
const SalesCalendar = () => {
    const { events } = useSalesEvents();
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [viewMode, setViewMode] = useState('month');
    const [openMeetingModal, setOpenMeetingModal] = useState(false);
    // To get the First date of month:
    useEffect(() => {
        // Whenever month changes, auto-select first day of that month
        setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1));
    }, [currentMonth]);
    const handlePrevMonth = () => {
        setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
    };
    const handleNextMonth = () => {
        setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
    };
    const handleViewChange = (mode) => {
        setViewMode(mode);
        if (mode === 'today' || mode === 'week') {
            setSelectedDate(new Date());
        }
    };
    return (
        <div className="container">
            {/* Header */}
            <div className="calendar-header">
                <button className="btn btn-primary" onClick={handlePrevMonth}>{"<"}</button>
                <span className="h3 text-center">
                    {currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}
                    <div className="d-flex gap-2 mt-2">
                        <button className={`btn ${viewMode === 'today' ? 'btn-dark' : 'btn-primary'}`}
                            onClick={() => handleViewChange('today')}>Today</button>
                        <button className={`btn ${viewMode === 'week' ? 'btn-dark' : 'btn-primary'}`}
                            onClick={() => handleViewChange('week')}>Week</button>
                        <button className={`btn ${viewMode === 'month' ? 'btn-dark' : 'btn-primary'}`}
                            onClick={() => handleViewChange('month')}>Month</button>
                    </div>
                </span>
                <button className="btn btn-primary" onClick={handleNextMonth}>{">"}</button>
            </div>

            <div className="d-flex calendar-container">
                <div className="calendar-left">
                    <Calendar
                        currentMonth={currentMonth}
                        selectedDate={selectedDate}
                        viewMode={viewMode}
                        setSelectedDate={setSelectedDate}
                        openMeetingModal={openMeetingModal}
                        setOpenMeetingModal={setOpenMeetingModal}
                    />
                </div>

                <div className="calendar-right">
                    <div className="d-flex justify-content-end mb-2">
                        <button
                            className=" schedule_btn"
                            onClick={() => setOpenMeetingModal(true)}
                        >
                            Schedule Meeting
                        </button>
                    </div>
                    <Events
                        events={events}
                        selected={selectedDate}
                        selectedDate={selectedDate}
                    />
                </div>
            </div>

        </div>
    );
};
export default SalesCalendar;
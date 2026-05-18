import { useState } from "react";
import Meeting from "./Meeting";
const Calendar = ({
    currentMonth,
    selectedDate,
    viewMode,
    setSelectedDate,
    openMeetingModal,
    setOpenMeetingModal
}) => {
    const getFirstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();
    const getDaysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
    const selectedDateFormatted = selectedDate.getFullYear() + "-" + String(selectedDate.getMonth() + 1).padStart(2, "0") + "-" + String(selectedDate.getDate()).padStart(2, "0");
    const selected = new Date(selectedDateFormatted + "T00:00:00");
    const handleDateClick = (day) => {
        if (day) {
            setSelectedDate(new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day));
        }
    };
    const renderCalendar = () => {
        const daysInMonth = getDaysInMonth(currentMonth.getFullYear(), currentMonth.getMonth());
        const firstDay = getFirstDayOfMonth(currentMonth.getFullYear(), currentMonth.getMonth());
        // Prepare all days of the month including empty slots for first week
        let days = [];
        for (let i = 0; i < firstDay; i++) days.push(null);
        for (let i = 1; i <= daysInMonth; i++) days.push(i);
        while (days.length % 7 !== 0) days.push(null); // fill last week
        // Today view - single block
        if (viewMode === 'today') {
            return (
                <div className="week-row">
                    <div className="calendar-day selected">{selectedDate.getDate()}</div>
                </div>
            );
        }
        // Week view - 7 days only
        if (viewMode === 'week') {
            const base = new Date(selectedDate);
            const startOfWeek = new Date(base.setDate(base.getDate() - base.getDay()));
            const weekDays = Array.from({ length: 7 }, (_, i) => {
                let day = new Date(startOfWeek);
                day.setDate(startOfWeek.getDate() + i);
                return day.getDate();
            });
            return (
                <div className="week-row">
                    {weekDays.map((day, i) => (
                        <div
                            key={i}
                            className={`calendar-day ${day === selectedDate.getDate() ? 'selected' : ''}`}
                            onClick={() => handleDateClick(day)}
                        >
                            {day}
                        </div>
                    ))}
                </div>
            );
        }
        // Month view - full month grid
        const weeks = days.reduce((acc, day, i) => {
            if (i % 7 === 0) acc.push([]);
            acc[acc.length - 1].push(day);
            return acc;
        }, []);
        return weeks.map((week, index) => (
            <div key={index} className="week-row">
                {week.map((day, i) => (
                    <div
                        key={i}
                        className={`calendar-day ${day === selectedDate.getDate() ? 'selected' : ''}`}
                        onClick={() => handleDateClick(day)}
                    >
                        {day || ''}
                    </div>
                ))}
            </div>
        ));
    };
    return (
        <>
            <div className="calendar-wrapper">
                <div className="calendar-grid">
                    <div className="calendar-week-header">
                        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                            <div key={day} className="calendar-week-day">{day}</div>
                        ))}
                    </div>
                    {renderCalendar()}
                </div>
            </div>
            {openMeetingModal && (
                <Meeting
                    open={openMeetingModal}
                    onClose={() => setOpenMeetingModal(false)}
                    selectedDate={selectedDate}
                />
            )}
        </>
    )
}
export default Calendar;
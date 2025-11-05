// src/types/googleCalendar.ts
export type GoogleCalendarTimedEvent = {
    summary: string;
    description?: string;
    start: { dateTime: string; timeZone: string };
    end: { dateTime: string; timeZone: string };
};

export type GoogleCalendarAllDayEvent = {
    summary: string;
    description?: string;
    start: { date: string };
    end: { date: string };
    reminders?: {
        useDefault: boolean;
        overrides?: Array<{
            method: "email" | "popup";
            minutes: number; // minutes before event start
        }>;
    };
};

export type GoogleCalendarEvent = GoogleCalendarTimedEvent | GoogleCalendarAllDayEvent;

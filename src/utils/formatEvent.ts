// src/utils/formatEvent.ts
import { DateTime } from "luxon";
import type { GoogleCalendarEvent } from "./types";

/**
 * Parse a few common date representations to a Luxon DateTime in the given zone.
 */
function parseDateInputToDateTime(d: any, zone?: string): DateTime {
  if (!d) return DateTime.now().setZone(zone || "utc");

  if (typeof d === "object" && typeof d.toDate === "function") {
    return DateTime.fromJSDate(d.toDate()).setZone(zone || "utc", { keepLocalTime: false });
  }

  if (d instanceof Date) {
    return DateTime.fromJSDate(d).setZone(zone || "utc", { keepLocalTime: false });
  }

  if (typeof d === "string") {
    const ddmmyyyy = /^(\d{1,2})-(\d{1,2})-(\d{4})$/;
    const m = d.match(ddmmyyyy);
    if (m) {
      const [, dd, mm, yyyy] = m;
      return DateTime.fromObject(
        { year: +yyyy, month: +mm, day: +dd },
        { zone: zone || "utc" }
      );
    }
    const dt = DateTime.fromISO(d, { zone: zone || "utc" });
    if (dt.isValid) return dt;
    const parsed = new Date(d);
    if (!isNaN(parsed.getTime())) return DateTime.fromJSDate(parsed).setZone(zone || "utc");
  }

  return DateTime.now().setZone(zone || "utc");
}

/**
 * Create a Google Calendar compatible event object.
 * - If p.time is absent -> returns an all-day event (start.date / end.date)
 * - If p.time is present -> returns timed event with dateTime and timeZone
 *
 * IMPORTANT: pass the user's IANA timezone (eg "Asia/Kolkata") as userTimeZone when calling.
 */
export function formatPostAsEvent(p: any, userTimeZone?: string): GoogleCalendarEvent {
  const tz = userTimeZone || "UTC";
  const baseDateDt = parseDateInputToDateTime(p?.date, tz);
  const timeString: string | undefined = p?.time;
  const durationMinutes = typeof p?.durationMinutes === "number" ? p.durationMinutes : 60;
  const remindBefore = typeof p?.remindBefore === "number" ? p.remindBefore : null;

  const title = p?.title || "Untitled Event";
  const description = p?.description || "";

  // All-day event (no time provided)
  if (!timeString) {
    const startDate = baseDateDt.toISODate(); // YYYY-MM-DD in user's zone
    const endDate = baseDateDt.plus({ days: 1 }).toISODate(); // Google uses exclusive end date for all-day
    return {
      summary: title,
      description,
      start: { date: startDate || "" },
      end: { date: endDate || "" },
      // For all-day events, Google only supports reminders in "popup" mode.
      reminders: remindBefore
        ? {
          useDefault: false,
          overrides: [{ method: "popup", minutes: remindBefore }],
        }
        : { useDefault: true },
    };
  }

  // Timed event
  const [h, m] = (timeString || "09:00").split(":").map((x: string) => Number(x));
  const startDt = baseDateDt
    .set({ hour: h, minute: m, second: 0, millisecond: 0 })
    // keepLocalTime ensures the hour/minute we set are preserved in the target zone
    .setZone(tz, { keepLocalTime: true });
  const endDt = startDt.plus({ minutes: durationMinutes });

  // Provide dateTime without an offset and include timeZone separately (Google accepts this)
  const startDateTimeLocal = startDt.toISO({ suppressMilliseconds: true, includeOffset: false });
  const endDateTimeLocal = endDt.toISO({ suppressMilliseconds: true, includeOffset: false });

  return {
    summary: title,
    description,
    start: { dateTime: startDateTimeLocal!, timeZone: tz },
    end: { dateTime: endDateTimeLocal!, timeZone: tz },
    reminders: remindBefore
      ? {
          useDefault: false,
          overrides: [{ method: "popup", minutes: remindBefore }],
        }
      : { useDefault: true },
  };
}

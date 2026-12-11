/**
 * Industrial Date Utilities for Car Rental System
 * Handles all date parsing, validation, and formatting operations
 */

export interface DateTimeComponents {
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  iso: string;  // YYYY-MM-DDTHH:MM
}

export function isValidDateValue(date: Date | string | null | undefined): boolean {
  if (!date) return false;
  try {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    return !isNaN(dateObj.getTime()) && dateObj.getTime() > 0;
  } catch {
    return false;
  }
}

export function generateDefaultBookingDates(): { start: DateTimeComponents; end: DateTimeComponents } {
  const now = new Date();
  const startDateTime = new Date(now.getTime() + (60 * 60 * 1000)); 
  const startDate = startDateTime.toISOString().split('T')[0];
  const startTime = startDateTime.toISOString().split('T')[1].substring(0, 5);
  const endDateTime = new Date(startDateTime.getTime() + (2 * 60 * 60 * 1000)); 
  const endDate = endDateTime.toISOString().split('T')[0];
  const endTime = endDateTime.toISOString().split('T')[1].substring(0, 5);

  return {
    start: { date: startDate, time: startTime, iso: `${startDate}T${startTime}` },
    end: { date: endDate, time: endTime, iso: `${endDate}T${endTime}` }
  };
}

export function parseUrlDateParams(startParam?: string | null, endParam?: string | null): {
  start: DateTimeComponents | null;
  end: DateTimeComponents | null;
} {
  const parseSingleParam = (param: string | null | undefined): DateTimeComponents | null => {
    if (!param || typeof param !== 'string') return null;
    try {
      const parts = param.split('T');
      if (parts.length === 1) {
        const date = parts[0];
        return { date, time: '09:00', iso: `${date}T09:00` } as DateTimeComponents;
      } else if (parts.length === 2) {
        const [date, time] = parts;
        return { date, time: time.length >= 5 ? time.substring(0, 5) : time, iso: `${date}T${time}` };
      }
    } catch (error) { return null; }
    return null;
  };
  return { start: parseSingleParam(startParam), end: parseSingleParam(endParam) };
}

export function formatDateForDisplay(date: Date | string | null): string {
  if (!date) return 'N/A';
  try {
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) return 'N/A';
    
    // Use UTC methods to avoid timezone conversion issues
    const day = dateObj.getUTCDate();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = monthNames[dateObj.getUTCMonth()];
    const year = dateObj.getUTCFullYear();
    
    return `${day} ${month} ${year}`;
  } catch (error) {
    return 'N/A';
  }
}

export function formatTimeForDisplay(date: Date | string | null): string {
  if (!date) return '--:--';
  try {
    let dateObj: Date;
    if (typeof date === 'string' && date.match(/^\d{2}:\d{2}$/)) {
      const today = new Date().toISOString().split('T')[0];
      dateObj = new Date(`${today}T${date}:00`);
    } else {
      dateObj = new Date(date);
    }
    if (isNaN(dateObj.getTime())) return '--:--';
    return dateObj.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', hour12: false });
  } catch (error) {
    return '--:--';
  }
}

export function generateTimeOptions(): string[] {
  const times: string[] = [];
  for (let hour = 0; hour < 24; hour++) {
    for (let minute = 0; minute < 60; minute += 30) {
      times.push(`${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`);
    }
  }
  return times;
}

export function getMinPickupDate(): string {
  const minDate = new Date();
  minDate.setHours(minDate.getHours() + 2);
  return minDate.toISOString().split('T')[0];
}

export function getLocalDateInputValue(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function getNextDateInputValue(dateStr: string): string {
  if (!dateStr) return getLocalDateInputValue();

  const date = new Date(`${dateStr}T00:00:00`);
  date.setDate(date.getDate() + 1);

  return getLocalDateInputValue(date);
}

export function getDateRangeDurationDays(startDate: string, endDate: string): number {
  if (!startDate || !endDate) return 0;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${endDate}T00:00:00`);

  return Math.max(0, Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)));
}

export function formatDateInputForDisplay(dateStr: string): string {
  if (!dateStr) return 'N/A';

  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return 'N/A';

  return date.toLocaleDateString(undefined, {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export const FRANCE_TIMEZONE = 'Europe/Paris';
export const DEFAULT_BOOKING_TIME = '12:00';

export function normalizeTimeInput(value?: string | null, fallback = DEFAULT_BOOKING_TIME): string {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return fallback;
  return value;
}

/**
 * Convert a branch-local wall-clock date (YYYY-MM-DD) and time (HH:MM)
 * in the given IANA timezone (defaults to Europe/Paris) to a UTC ISO string,
 * handling CET/CEST daylight saving transitions accurately.
 */
export function branchLocalToUtcIso(
  dateStr: string,
  timeStr: string = DEFAULT_BOOKING_TIME,
  timeZone: string = FRANCE_TIMEZONE
): string {
  if (!dateStr) return '';
  const safeTime = normalizeTimeInput(timeStr);
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = safeTime.split(':').map(Number);
  if (!year || !month || !day || Number.isNaN(hour) || Number.isNaN(minute)) return '';

  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });

  const getOffsetMs = (utcMs: number): number => {
    const parts = formatter.formatToParts(new Date(utcMs));
    const map: Record<string, number> = {};
    for (const part of parts) {
      if (part.type !== 'literal') map[part.type] = Number(part.value);
    }
    const asUtc = Date.UTC(
      map.year,
      map.month - 1,
      map.day,
      map.hour === 24 ? 0 : map.hour,
      map.minute,
      map.second
    );
    return asUtc - utcMs;
  };

  const utcGuess = Date.UTC(year, month - 1, day, hour, minute, 0);
  const firstPass = utcGuess - getOffsetMs(utcGuess);
  const secondPass = utcGuess - getOffsetMs(firstPass);
  return new Date(secondPass).toISOString();
}

export function formatBranchDateTime(
  value: Date | string | null | undefined,
  timeZone: string = FRANCE_TIMEZONE,
  options?: { includeZone?: boolean }
): string {
  if (!value) return 'N/A';
  const dateObj = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(dateObj.getTime())) return 'N/A';

  const includeZone = options?.includeZone ?? true;
  return dateObj.toLocaleString(undefined, {
    timeZone,
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    ...(includeZone ? { timeZoneName: 'short' } : {}),
  });
}

export function getExactDurationDays(startIso: string, endIso: string): number {
  if (!startIso || !endIso) return 0;
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end <= start) return 0;
  return Math.floor((end - start) / (1000 * 60 * 60 * 24));
}

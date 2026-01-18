import { startOfDay, addMinutes, isAfter, isBefore, parseISO, addHours, set } from 'date-fns';

interface SimpleEvent {
    startTime: string; // ISO
    endTime: string;   // ISO
}

export const findAvailableSlot = (
    events: SimpleEvent[],
    durationMinutes: number
): Date | null => {
    const today = new Date();
    // Search window: 08:00 to 22:00
    let cursor = set(today, { hours: 8, minutes: 0, seconds: 0, milliseconds: 0 });
    const dayEnd = set(today, { hours: 22, minutes: 0, seconds: 0, milliseconds: 0 });

    // Sort events by start time
    const sortedEvents = [...events].sort((a, b) =>
        parseISO(a.startTime).getTime() - parseISO(b.startTime).getTime()
    );

    // Iteratively check for gaps
    // A more efficient way is to scan linearly, but stepping is safer for "Tetris" fit
    while (isBefore(cursor, dayEnd)) {
        const potentialEnd = addMinutes(cursor, durationMinutes);

        if (isAfter(potentialEnd, dayEnd)) break;

        // Check if this slot [cursor, potentialEnd] overlaps with any event
        const hasConflict = sortedEvents.some(event => {
            const eStart = parseISO(event.startTime);
            const eEnd = parseISO(event.endTime);

            // Overlap logic: (StartA < EndB) and (EndA > StartB)
            return isBefore(cursor, eEnd) && isAfter(potentialEnd, eStart);
        });

        if (!hasConflict) {
            return cursor;
        }

        // If conflict, jump forward (naive optimization: jump 15 mins)
        cursor = addMinutes(cursor, 15);
    }

    return null; // No slot found
};

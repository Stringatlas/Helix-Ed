import type { EventData } from '$lib/types';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];

/** Epoch ms of the first start time in the committed event metadata
 * ("January 16, 2027" + "8:00 AM to 5:00 PM PT"), or null when the text is
 * not an unambiguous Pacific-time start. Never guesses. */
export function eventStart(event: Pick<EventData, 'date' | 'time'> | null): number | null {
	if (!event?.time || !/\b(PT|Pacific)/i.test(event.time)) return null;
	const day = /([A-Za-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})/.exec(event.date ?? '');
	const clock = /(\d{1,2})(?::(\d{2}))?\s*(am|pm)/i.exec(event.time);
	if (!day || !clock) return null;
	const month = MONTHS.findIndex(name => name.startsWith(day[1].toLowerCase().slice(0, 3)));
	if (month < 0) return null;
	let hour = Number(clock[1]) % 12;
	if (clock[3].toLowerCase() === 'pm') hour += 12;
	const minute = Number(clock[2] ?? 0);
	const format = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Los_Angeles', hour: 'numeric', hourCycle: 'h23' });
	// Pacific is UTC-8 or UTC-7; take the offset whose local hour matches.
	for (const offset of [8, 7]) {
		const ms = Date.UTC(Number(day[3]), month, Number(day[2]), hour + offset, minute);
		if (Number(format.format(ms)) === hour) return ms;
	}
	return null;
}

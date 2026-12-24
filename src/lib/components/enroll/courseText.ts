import type { Course } from "$lib/types";

export type Segment = { text: string; bold: boolean };

// Split text on **bold** markers into plain/bold segments (rendered as text, never as HTML).
export function boldSegments(text: string | undefined | null): Segment[] {
    const parts = (text ?? "").split("**");
    // An odd number of markers leaves an unclosed one; treat the tail as plain text.
    const closed = parts.length % 2 === 1 ? parts.length : parts.length - 1;
    const out: Segment[] = [];
    parts.forEach((text, i) => {
        if (!text) return;
        out.push({ text: i % 2 === 1 && i < closed ? text : i % 2 === 1 ? `**${text}` : text, bold: i % 2 === 1 && i < closed });
    });
    return out;
}

// Short course blurb: `summary` when set, otherwise the plain description (CSS clamps it).
export function summaryText(course: Course): string {
    const s = course.summary?.trim();
    if (s) return s;
    return (course.description ?? "").replace(/\s+/g, " ").trim();
}

// "Mon, Tue & Thu, 9:30–10:30 pm PST", skipping missing parts.
export function daysAndTime(course: Course): string {
    return [course.meetingDays, course.classTime].map((s) => s?.trim()).filter(Boolean).join(", ");
}

// "24 classes on Zoom" / "24 classes" / "Zoom".
export function classesLine(course: Course): string {
    const n = course.classCount;
    const fmt = course.classFormat?.trim();
    if (n) return `${n} classes${fmt ? ` on ${fmt}` : ""}`;
    return fmt ?? "";
}

// "Live on Zoom" for short formats; longer descriptive formats are shown as written.
export function formatLabel(course: Course): string {
    const fmt = course.classFormat?.trim();
    if (!fmt) return "";
    return fmt.length <= 24 && !/\blive\b/i.test(fmt) ? `Live on ${fmt}` : fmt;
}

const dateRe = /(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)\s*[-–—]\s*(\d{1,2}\/\d{1,2}(?:\/\d{2,4})?)/;
const shortYear = (d: string) => d.replace(/^(\d{1,2}\/\d{1,2})\/(\d{4})$/, (_, md, y) => `${md}/${y.slice(2)}`);

// "6/18/26 – 8/9/26" parsed from the `dates` string; falls back to `dateRange`.
export function numericDates(course: Course): string {
    const m = (course.dates ?? "").match(dateRe);
    if (m) return `${shortYear(m[1])} – ${shortYear(m[2])}`;
    return course.dateRange?.trim() ?? "";
}

// Compact one-line meta: "6/18/26 – 8/9/26, Thu & Sun, 7:00–8:30 pm PST, 15 classes".
export function compactMeta(course: Course): string {
    return [numericDates(course), course.meetingDays?.trim(), course.classTime?.trim(), course.classCount ? `${course.classCount} classes` : ""]
        .filter(Boolean)
        .join(", ");
}

// Search result title, kept to about 60 characters.
export function seoTitle(course: Course): string {
    const season = course.season?.trim();
    const rest = `${course.title} Class${season ? `, ${season}` : ""} | HelixEd`;
    const full = `Online ${rest}`;
    return full.length <= 60 ? full : rest;
}

// Meta description of at most 155 characters. Whole clauses are dropped, never cut.
export function seoDescription(course: Course): string {
    const grades = course.gradeLevel?.trim().match(/^grades?\s+(.+)$/i)?.[1];
    const season = course.season?.trim();
    const lead = [`Online ${course.title} course${grades ? ` for grades ${grades}` : ""}`, season].filter(Boolean).join(", ");
    const status = `Registration is ${course.registrationOpen ? "open" : "closed"}.`;
    const full = `${lead}, taught by university students. ${status}`;
    return full.length <= 155 ? full : `${lead}. ${status}`;
}

const SUBJECT_ORDER = ["math", "physics", "chemistry", "biology", "economics", "computer science"];

// Design order first, then any other subjects alphabetically.
export function subjectRank(key: string): number {
    const i = SUBJECT_ORDER.indexOf(key);
    return i === -1 ? SUBJECT_ORDER.length : i;
}

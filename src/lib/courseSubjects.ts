import { PROGRAMS, type Unit } from "$lib/blastocyst/content";
import { subjectKey, seasonYear } from "$lib/components/enroll/subjectTints";
import type { Course } from "$lib/types";

/**
 * The permanent /courses/<slug> pages. Each class in Sanity has a year in its
 * address (/classes/biology-summer-2026), so every season used to start from
 * nothing in search results. These addresses stay, and list whichever classes
 * are open.
 *
 * The text comes from the course descriptions and syllabi. It must stay true
 * between seasons: no dates, prices or instructors, which come from Sanity.
 */
export interface CourseSubject {
    slug: string;
    /** Matches a course's `subject` in Sanity, via subjectKey(). */
    key: string;
    name: string;
    /** For the page title and H1: "biology class". */
    noun: string;
    intro: string;
    /** What a student should already know. */
    background: string;
    units: Unit[];
    unitsNote?: string;
}

const unitsOf = (key: string): Unit[] => PROGRAMS.find((p) => p.key === key)?.units ?? [];

export const COURSE_SUBJECTS: CourseSubject[] = [
    {
        slug: "biology", key: "biology", name: "Biology", noun: "biology class",
        intro: "A live introduction to high school biology for middle and high school students. The topics closely follow AP Biology.",
        background: "No biology background needed.",
        units: unitsOf("bio"),
    },
    {
        slug: "chemistry", key: "chemistry", name: "Chemistry", noun: "chemistry class",
        intro: "A live introduction to high school chemistry for middle and high school students. The topics closely follow AP Chemistry.",
        background: "Basic algebra is strongly recommended. We review the math you need.",
        units: unitsOf("chem"),
    },
    {
        slug: "physics", key: "physics", name: "Physics", noun: "physics class",
        intro: "A live introduction to high school mechanics for middle and high school students. The topics closely follow AP Physics 1 and AP Physics C: Mechanics.",
        background: "Basic algebra is strongly recommended. We review the math you need.",
        units: unitsOf("physics"),
    },
    {
        slug: "economics", key: "economics", name: "Economics", noun: "economics class",
        intro: "A live introduction to microeconomics and macroeconomics. The topics closely follow the AP Microeconomics and AP Macroeconomics curriculum.",
        background: "Basic algebra is strongly recommended. No economics background needed.",
        units: unitsOf("econ"),
    },
    {
        slug: "computer-science", key: "computer science", name: "Computer Science", noun: "computer science class",
        intro: "A live introduction to programming in Java for middle and high school students. The topics closely follow AP Computer Science A.",
        background: "Basic algebra is strongly recommended. We review the math you need.",
        // From the summer 2026 syllabus.
        units: [
            { name: "Java basics", topics: ["Variables and data types", "Expressions", "User input"] },
            { name: "Control flow", topics: ["Conditionals", "Loops", "Nested loops"] },
            { name: "Methods and arrays", topics: ["Writing methods", "Arrays", "2D arrays"] },
            { name: "Algorithms", topics: ["Searching", "Sorting", "Recursion"] },
            { name: "Objects", topics: ["Classes and objects", "Encapsulation", "Inheritance"] },
        ],
    },
    {
        slug: "math", key: "math", name: "Math", noun: "math class",
        intro: "Live math classes for middle and high school students. We have taught Precalculus and Calculus BC, both based on the AP curriculum.",
        background: "Algebra and trigonometry are strongly recommended.",
        units: unitsOf("math"),
        unitsNote: "These are the Precalculus topics. See the past classes below for Calculus BC.",
    },
];

export const findSubject = (slug: string): CourseSubject | undefined =>
    COURSE_SUBJECTS.find((s) => s.slug === slug.trim().toLowerCase().replace(/\s+/g, "-"));

/** "/courses/biology". A subject added in Sanity but not above still gets its featured class. */
export function subjectPath(subject: string | undefined | null): string {
    const found = COURSE_SUBJECTS.find((s) => s.key === subjectKey(subject));
    return found ? `/courses/${found.slug}` : `/subjects/${encodeURIComponent(subjectKey(subject))}`;
}

/** A subject's classes, newest season first. */
export function classesIn(courses: Course[], subject: CourseSubject): Course[] {
    return courses
        .filter((c) => c.slug?.current && subjectKey(c.subject) === subject.key)
        .sort((a, b) => (seasonYear(b.season) ?? 0) - (seasonYear(a.season) ?? 0));
}

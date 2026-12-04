import { writable } from 'svelte/store';
import { client } from './sanityClient';
import type { Instructor, Course } from '$lib/types';

export const instructors = writable<Instructor[]>([]);
export const teachers = writable<Instructor[]>([]);
export const tas = writable<Instructor[]>([]);
export const officers = writable<Instructor[]>([]);

export const biobrawlCommittee = writable<Instructor[]>([]);
export const pastMembers = writable<Instructor[]>([]);
export const mascots = writable<Instructor[]>([]);

export const courses = writable<Course[]>([]);
export const openCourses = writable<Course[]>([]);
export const closedCourses = writable<Course[]>([]);

export const featuredSubjects = writable<string[]>([]);


export async function fetchInstructors() {
    const query = `*[_type == "instructor"]{..., achievements, teamGroups, pastMember, "imageUrl": image.asset->url}`;
    const data: Instructor[] = await client.fetch(query);
    const byOrder = (list: Instructor[]) => [...list].sort((a, b) => (a.sortOrder || 999) - (b.sortOrder || 999));
    const isMascot = (i: Instructor) => i.role === "Mascot";
    // Current people: not a mascot, not a past member.
    const current = data.filter((i) => !isMascot(i) && !i.pastMember);
    instructors.set(data);
    teachers.set(byOrder(current.filter((i) => i.role === "Teacher")));
    tas.set(byOrder(current.filter((i) => i.role === "TA")));
    officers.set(byOrder(current.filter((i) => i.officer)));
    biobrawlCommittee.set(byOrder(current.filter((i) => i.teamGroups?.includes("biobrawlCommittee"))));
    pastMembers.set(byOrder(data.filter((i) => !isMascot(i) && i.pastMember)));
    mascots.set(byOrder(data.filter((i) => isMascot(i) && !i.pastMember)));
}

export async function fetchCourses() {
    const query = `*[_type == "course"]{..., gradeLevel, classCount, meetingDays, dateRange, classTime, level, "posterUrl": poster.asset->url}`;
    const data: Course[] = await client.fetch(query);
    courses.set(data);
    openCourses.set(data.filter((c) => c.registrationOpen));
    closedCourses.set(data.filter((c) => !c.registrationOpen));
}

export async function fetchFeaturedSubjects() {
    const query = `*[_type == "uiCopy"][0].featuredSubjects`;
    const data: string[] = await client.fetch(query);
    featuredSubjects.set(data || []);
}

instructors.subscribe((value) => {
  console.log('Updated instructors:', value);
});

courses.subscribe((value) => {
  console.log('Updated courses:', value);
});

fetchInstructors();
fetchCourses();
fetchFeaturedSubjects();
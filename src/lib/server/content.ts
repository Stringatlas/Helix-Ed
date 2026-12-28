import { client } from "$lib/stores/sanityClient";
import type { Course, Instructor, Role, UICopy } from "$lib/types";

// Page content from Sanity. Server only, on purpose: call these from
// +page.server.ts and +layout.server.ts, never from a +page.ts. A +page.ts load
// runs again in the browser, so when that second request failed, a page that had
// arrived complete was replaced by the error page and its noindex tag. The
// status was still 200, so Google obeyed the tag and dropped /courses/math and
// /courses/computer-science (December 2026).

const instructorQuery = `*[_type == "instructor"]{..., "imageUrl": image.asset->url, "roles": roles[]->{_id, title, sortOrder, showOnBiobrawl}, "biobrawlRoles": biobrawlRoles[]->{_id, title, sortOrder, showOnBiobrawl}}`;

// One list of roles per person. Documents not yet migrated still carry the old
// `role` string, `biobrawlRoles` and teamGroups, so build roles from those when
// `roles` is empty. Then derive the legacy `role` string (Mascot > Teacher > TA)
// that the course pages and the teachers / tas stores still read.
function normalizeRoles(person: Instructor): Instructor {
    let roles = (person.roles ?? []).filter((r) => r?.title);
    if (!roles.length) {
        roles = [];
        if (person.role) roles.push({ _id: `legacy-${person.role}`, title: person.role });
        const bb = (person.biobrawlRoles ?? []).filter((r) => r?.title);
        roles.push(...bb);
        if (!bb.length && person.teamGroups?.includes("biobrawlCommittee")) {
            roles.push({ _id: "legacy-committee", title: "BioBrawl Committee" });
        }
    }
    const seen = new Set<string>();
    const unique: Role[] = roles.filter((r) => {
        const key = r.title.trim().toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
    const has = (title: string) => unique.some((r) => r.title.trim().toLowerCase() === title.toLowerCase());
    // The mascot role is titled "Good Kitty" in Sanity; "Mascot" is its old title.
    const role = has("Good Kitty") || has("Mascot") ? "Mascot" : ["Teacher", "TA"].find(has);
    return { ...person, roles: unique, role };
}
const courseQuery = `*[_type == "course"]{..., "posterUrl": poster.asset->url}`;
const uiCopyQuery = `*[_type == "uiCopy"][0]{featuredSubjects, enrollNote}`;

export async function getInstructors(): Promise<Instructor[]> {
    const data = await client.fetch<Instructor[]>(instructorQuery);
    return data.map(normalizeRoles);
}

export function getCourses(): Promise<Course[]> {
    return client.fetch<Course[]>(courseQuery);
}

export function getCourse(slug: string): Promise<Course | null> {
    return client.fetch<Course | null>(
        `*[_type == "course" && slug.current == $slug][0]{..., "posterUrl": poster.asset->url}`,
        { slug },
    );
}

// Every page needs this, so a failure falls back to empty instead of an error.
export async function getUICopy(): Promise<UICopy> {
    try {
        const data = await client.fetch<UICopy | null>(uiCopyQuery);
        return { featuredSubjects: data?.featuredSubjects ?? [], enrollNote: data?.enrollNote };
    } catch {
        return { featuredSubjects: [] };
    }
}

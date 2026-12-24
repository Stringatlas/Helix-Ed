import { helixedClient } from "$lib/stores/sanityClient";

export type TeamPerson = {
    _id: string;
    name: string;
    school?: string;
    schoolShort?: string;
    bio?: string;
    additionalRole?: string;
    imageUrl?: string;
    alt?: string;
};
type Person = TeamPerson & { sortOrder?: number };
export type TeamGroup = { id: string; title: string; people: TeamPerson[] };

const QUERY = `{"roles": *[_type=="biobrawlRole"]{_id,title,sortOrder,showOnBiobrawl}, "people": *[_type=="instructor" && pastMember != true && (("biobrawl" in orgs) || (!defined(orgs) && (count(roles[@->showOnBiobrawl == true]) > 0 || count(biobrawlRoles) > 0 || "biobrawlCommittee" in teamGroups)))]{_id,name,orgs,school,schoolShort,bio,additionalRole,sortOrder,teamGroups,"imageUrl": image.asset->url,"alt": image.alt,"roles": roles[]->{_id,title,showOnBiobrawl},"biobrawlRoles": biobrawlRoles[]->{_id,title}}}`;

const LEGACY_TITLE = "BioBrawl Committee";
const TEAM_ID = "__team";
const byOrder = (a?: number, b?: number) => (a ?? 999) - (b ?? 999);

// Server only. Sanity answers browsers only from addresses on its allowed list,
// and biobrawl.helix-ed.org isn't on it: asked from the page, it was refused,
// retried for 4 seconds and then emptied the team the server had sent.
// Never throws: the schema may not be deployed yet, and the page must not break.
export async function loadTeam(): Promise<TeamGroup[]> {
    try {
        const data = await helixedClient.fetch(QUERY, {}, { signal: AbortSignal.timeout(2000) });
        const roles: { _id: string; title: string; sortOrder?: number; showOnBiobrawl?: boolean }[] = data?.roles ?? [];
        const people: any[] = data?.people ?? [];
        const groups = new Map<string, { title: string; sortOrder?: number; people: Person[] }>();
        const sortOf = new Map<string, number | undefined>();
        // Only showOnBiobrawl roles become groups; legacy biobrawlRoles refs are added lazily below.
        for (const r of roles) {
            if (!r?.title) continue;
            sortOf.set(r._id, r.sortOrder);
            if (r.showOnBiobrawl === true) groups.set(r._id, { title: r.title, sortOrder: r.sortOrder, people: [] });
        }

        let legacyKey: string | undefined;
        for (const [k, g] of groups) if (g.title === LEGACY_TITLE) legacyKey = k;

        for (const p of people) {
            // Unified `roles` holds every role (HelixEd ones too); keep only the BioBrawl ones.
            const unified = (p.roles ?? []).filter((r: any) => r?._id);
            let refs: any[];
            let targets: string[];
            if (unified.length) {
                refs = unified.filter((r: any) => r.showOnBiobrawl === true);
                targets = refs.map((r: any) => r._id);
            } else {
                // Not yet migrated: biobrawlRoles were all BioBrawl roles, then the legacy committee flag.
                refs = (p.biobrawlRoles ?? []).filter((r: any) => r?._id);
                targets = refs.map((r: any) => r._id);
                if (!targets.length && p.teamGroups?.includes("biobrawlCommittee")) {
                    if (!legacyKey) {
                        legacyKey = "__legacy";
                        groups.set(legacyKey, { title: LEGACY_TITLE, sortOrder: undefined, people: [] });
                    }
                    targets = [legacyKey];
                }
            }
            // Opted in via orgs but holding no BioBrawl role: list under a trailing "Team" group.
            if (!targets.length && p.orgs?.includes("biobrawl")) {
                if (!groups.has(TEAM_ID)) groups.set(TEAM_ID, { title: "Team", sortOrder: 1000, people: [] });
                targets = [TEAM_ID];
            }
            for (const t of targets) {
                if (!groups.has(t)) {
                    const ref = refs.find((r: any) => r._id === t);
                    groups.set(t, { title: ref.title, sortOrder: sortOf.get(t), people: [] });
                }
                groups.get(t)!.people.push(p);
            }
        }
        return [...groups.entries()]
            .filter(([, g]) => g.people.length)
            .sort(([, a], [, b]) => byOrder(a.sortOrder, b.sortOrder) || a.title.localeCompare(b.title))
            .map(([id, g]) => ({
                id,
                title: g.title,
                people: g.people
                    .sort((a, b) => byOrder(a.sortOrder, b.sortOrder) || a.name.localeCompare(b.name))
                    // Only what the page shows: this is sent to the browser as data too.
                    .map(({ _id, name, school, schoolShort, bio, additionalRole, imageUrl, alt }) => ({
                        _id, name, school, schoolShort, bio, additionalRole, imageUrl, alt,
                    })),
            }));
    } catch {
        return [];
    }
}

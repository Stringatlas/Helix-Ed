import { helixedClient } from "$lib/stores/sanityClient";

export type TeamPerson = {
    _id: string;
    name: string;
    school?: string;
    schoolShort?: string;
    bio?: string;
    additionalRole?: string;
    sortOrder?: number;
    imageUrl?: string;
    alt?: string;
};
export type TeamGroup = { id: string; title: string; people: TeamPerson[] };

const QUERY = `{"roles": *[_type=="biobrawlRole"]{_id,title,sortOrder}, "people": *[_type=="instructor" && pastMember != true && (count(biobrawlRoles) > 0 || "biobrawlCommittee" in teamGroups)]{_id,name,school,schoolShort,bio,additionalRole,sortOrder,teamGroups,"imageUrl": image.asset->url,"alt": image.alt,"biobrawlRoles": biobrawlRoles[]->{_id,title}}}`;

const LEGACY_TITLE = "BioBrawl Committee";
const byOrder = (a?: number, b?: number) => (a ?? 999) - (b ?? 999);

// Never throws: the schema may not be deployed yet, and the page must not break.
export async function loadTeam(): Promise<TeamGroup[]> {
    try {
        const data = await helixedClient.fetch(QUERY);
        const roles: { _id: string; title: string; sortOrder?: number }[] = data?.roles ?? [];
        const people: any[] = data?.people ?? [];
        const groups = new Map<string, { title: string; sortOrder?: number; people: TeamPerson[] }>();
        for (const r of roles) if (r?.title) groups.set(r._id, { title: r.title, sortOrder: r.sortOrder, people: [] });

        let legacyKey: string | undefined;
        for (const [k, g] of groups) if (g.title === LEGACY_TITLE) legacyKey = k;

        for (const p of people) {
            const refs = (p.biobrawlRoles ?? []).filter((r: any) => r?._id);
            let targets: string[] = refs.map((r: any) => r._id);
            if (!targets.length && p.teamGroups?.includes("biobrawlCommittee")) {
                if (!legacyKey) {
                    legacyKey = "__legacy";
                    groups.set(legacyKey, { title: LEGACY_TITLE, sortOrder: undefined, people: [] });
                }
                targets = [legacyKey];
            }
            for (const t of targets) {
                if (!groups.has(t)) {
                    const ref = refs.find((r: any) => r._id === t);
                    groups.set(t, { title: ref.title, sortOrder: undefined, people: [] });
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
                people: g.people.sort((a, b) => byOrder(a.sortOrder, b.sortOrder) || a.name.localeCompare(b.name)),
            }));
    } catch {
        return [];
    }
}

export function capitalizeFirstLetter(str: string) {
        return str.charAt(0).toUpperCase() + str.slice(1);
}
// TODO: move these promo facts into the Sanity `uiCopy` document.
export const BIOBRAWL_PROMO = {
    year: 2027,
    headline: "BioBrawl 2027 Registration Now Open!",
    body: "Every winter, teams of middle and high school students compete online in a Science Bowl-style buzzer round and a biotech investment case. 2027 is our 4th year, after 34 teams from at least 3 states in the first three.",
    deadlineNote: "2027 registration is open until Jan 9",
    // Jan 9 2027, 11:59 PM PT
    registrationClosesAt: "2027-01-10T07:59:00Z",
    url: "https://biobrawl.helix-ed.org",
} as const;

export function isBioBrawlRegistrationOpen(now: Date = new Date()): boolean {
    return now.getTime() < new Date(BIOBRAWL_PROMO.registrationClosesAt).getTime();
}

// Client-only: BioBrawl is served from /bio-brawl on localhost, the subdomain in production.
export function resolveBioBrawlLink(fallback: string = BIOBRAWL_PROMO.url): string {
    return typeof window !== "undefined" && window.location.hostname.includes("localhost") ? "/bio-brawl" : fallback;
}

export function capitalizeFirstLetter(str: string) {
        return str.charAt(0).toUpperCase() + str.slice(1);
}
// Ask Sanity's CDN for a resized image in the browser's best format, so pages
// don't ship full-size originals. fit=max never upscales. SVG and GIF are left
// alone, as is anything not served by Sanity.
export function sanityImage(url: string | undefined | null, width: number): string | undefined {
    if (!url) return undefined;
    if (!url.startsWith("https://cdn.sanity.io/") || url.includes("?") || /\.(svg|gif)$/i.test(url)) return url;
    return `${url}?w=${width}&auto=format&fit=max`;
}

// TODO: move these promo facts into the Sanity `uiCopy` document.
export const BIOBRAWL_PROMO = {
    year: 2027,
    headline: "BioBrawl 2027 Registration Now Open!",
    body: [
        { t: "A ", em: false },
        { t: "buzzer round", em: true },
        { t: " and a ", em: false },
        { t: "biotech investment case", em: true },
        { t: ", every winter.", em: false },
    ],
    deadlineNote: "2027 registration is open until Jan 9",
    // Jan 9 2027, 11:59 PM PT
    registrationClosesAt: "2027-01-10T07:59:00Z",
    url: "https://biobrawl.helix-ed.org",
    caseUrl: "https://biobrawl.helix-ed.org/biology-case-competition",
    practiceUrl: "https://biobrawl.helix-ed.org/practice",
} as const;

export function isBioBrawlRegistrationOpen(now: Date = new Date()): boolean {
    return now.getTime() < new Date(BIOBRAWL_PROMO.registrationClosesAt).getTime();
}

// BioBrawl is a separate app on the `biobrawl` branch, deployed to the subdomain.
// Locally, run it with `vite dev --port 5174` from a checkout of that branch.
export const BIOBRAWL_LOCAL_URL = "http://localhost:5174";

// Client-only: the local BioBrawl dev server on localhost, the subdomain in production.
export function resolveBioBrawlLink(fallback: string = BIOBRAWL_PROMO.url): string {
    return typeof window !== "undefined" && window.location.hostname.includes("localhost") ? BIOBRAWL_LOCAL_URL : fallback;
}

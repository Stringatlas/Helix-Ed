import { loadTeam } from "$lib/team";

// Preload data for the home page
export const prerender = false; // Dynamic content from Sanity
export const ssr = true; // Enable server-side rendering for SEO
export const csr = true; // Enable client-side rendering for interactivity

export const load = async () => ({ team: await loadTeam() });

import { createClient, type SanityClient } from '@sanity/client';
import { env } from '$env/dynamic/private';

// Server-only: the write token must never reach the browser bundle.
// Returns null when SANITY_WRITE_TOKEN is not configured.
export function getSanityWriteClient(): SanityClient | null {
    const token = env.SANITY_WRITE_TOKEN;
    if (!token) return null;
    return createClient({
        projectId: 'snhw886v',
        dataset: 'production',
        apiVersion: '2024-01-01',
        useCdn: false,
        token,
    });
}

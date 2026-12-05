import { fail } from '@sveltejs/kit';
import type { Actions } from './$types';
import { getSanityWriteClient } from '$lib/server/sanityWrite';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const actions: Actions = {
    default: async ({ request }) => {
        const data = await request.formData();

        // Honeypot: real users never see or fill this. Pretend success.
        const company = data.get('company');
        if (typeof company === 'string' && company.trim() !== '') {
            return { success: true };
        }

        const raw = data.get('email');
        const email = typeof raw === 'string' ? raw.trim() : '';
        if (!email || email.length > 254 || !EMAIL_RE.test(email)) {
            return fail(400, { message: 'Please enter a valid email address.' });
        }

        const client = getSanityWriteClient();
        if (!client) {
            console.warn('[interest signup] SANITY_WRITE_TOKEN is not set; signup not saved.');
            return fail(503, { message: 'Signups are temporarily unavailable. Please try again later.' });
        }

        try {
            // The dataset is publicly readable. A dot in the _id puts the document
            // on a private path, so only authenticated requests (the Studio) can read
            // the email addresses.
            await client.create({
                _id: `interestSignup.${crypto.randomUUID()}`,
                _type: 'interestSignup',
                email,
                source: 'homepage',
                submittedAt: new Date().toISOString(),
            });
        } catch (err) {
            console.error('[interest signup] Sanity write failed:', err instanceof Error ? err.message : err);
            return fail(500, { message: 'Something went wrong. Please try again.' });
        }

        return { success: true };
    },
};

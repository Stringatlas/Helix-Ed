import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

/** The registration page now lives on the homepage; keep old links working. */
export const load: PageServerLoad = () => {
	throw redirect(301, '/');
};

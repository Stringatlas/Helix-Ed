import { getInstructors } from "$lib/server/content";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => ({
    instructors: await getInstructors(),
});

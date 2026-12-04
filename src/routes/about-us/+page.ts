import { ensureInstructors } from "$lib/stores/stores";
import type { PageLoad } from "./$types";

export const load: PageLoad = async () => ({
    instructors: await ensureInstructors(),
});

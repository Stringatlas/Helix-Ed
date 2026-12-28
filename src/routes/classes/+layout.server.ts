import { getInstructors } from "$lib/server/content";
import type { LayoutServerLoad } from "./$types";

export const load: LayoutServerLoad = async () => ({
    instructors: await getInstructors(),
});

import { error } from "@sveltejs/kit";
import { getCourse } from "$lib/server/content";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
    const course = await getCourse(params.slug);

    if (!course) throw error(404, "Course not found");
    return { course };
};

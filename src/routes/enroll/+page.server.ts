import { getCourses } from "$lib/server/content";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
    const courses = await getCourses();

    return {
        courses,
        openCourses: courses.filter((course) => course.registrationOpen),
        closedCourses: courses.filter((course) => !course.registrationOpen),
    };
};

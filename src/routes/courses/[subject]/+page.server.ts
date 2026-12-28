import { error, redirect } from "@sveltejs/kit";
import { classesIn, findSubject } from "$lib/courseSubjects";
import { getCourses } from "$lib/server/content";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
    const subject = findSubject(params.subject);
    if (!subject) throw error(404, "Course not found");
    // One address per subject: "Computer Science" and "BIOLOGY" go to the real one.
    if (params.subject !== subject.slug) throw redirect(301, `/courses/${subject.slug}`);

    const classes = classesIn(await getCourses(), subject);
    return {
        subject,
        open: classes.filter((c) => c.registrationOpen),
        past: classes.filter((c) => !c.registrationOpen),
    };
};

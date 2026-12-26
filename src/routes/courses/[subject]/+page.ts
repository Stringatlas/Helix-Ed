import { error, redirect } from "@sveltejs/kit";
import { classesIn, findSubject } from "$lib/courseSubjects";
import { ensureCourses } from "$lib/stores/stores";
import type { PageLoad } from "./$types";

export const load: PageLoad = async ({ params }) => {
    const subject = findSubject(params.subject);
    if (!subject) throw error(404, "Course not found");
    // One address per subject: "Computer Science" and "BIOLOGY" go to the real one.
    if (params.subject !== subject.slug) throw redirect(301, `/courses/${subject.slug}`);

    const classes = classesIn(await ensureCourses(), subject);
    return {
        subject,
        open: classes.filter((c) => c.registrationOpen),
        past: classes.filter((c) => !c.registrationOpen),
    };
};

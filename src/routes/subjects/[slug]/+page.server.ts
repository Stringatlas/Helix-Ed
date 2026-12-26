import { error, redirect } from "@sveltejs/kit";
import { findSubject } from "$lib/courseSubjects";
import { client } from "$lib/stores/sanityClient";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
    const subject = findSubject(params.slug);
    if (subject) throw redirect(301, `/courses/${subject.slug}`);

    // A subject added in Sanity that has no permanent page yet.
    const course = await client.fetch<{ slug?: string } | null>(
        `*[_type == "course" && featured == true && lower(subject) == lower($subject)][0]{"slug": slug.current}`,
        { subject: params.slug },
    );

    if (!course?.slug) {
        throw error(404, `We do not currently offer classes in ${params.slug}`);
    }

    throw redirect(302, `/classes/${encodeURIComponent(course.slug)}`);
};

<script lang="ts">
    import { onMount } from "svelte";
    import Seo from "$lib/components/Seo.svelte";
    import JsonLd from "$lib/components/JsonLd.svelte";
    import { seedCourse } from "$lib/stores/stores";
    import CourseHero from "$lib/components/course/CourseHero.svelte";
    import CourseDetails from "$lib/components/course/CourseDetails.svelte";
    import CourseSidebar from "$lib/components/course/CourseSidebar.svelte";
    import { seoTitle, seoDescription } from "$lib/components/enroll/courseText";
    import { sanityImage } from "$lib/util";
    import type { PageData } from "./$types";

    // The load function 404s an unknown slug (see +error.svelte), so course is always set.
    export let data: PageData;

    onMount(() => seedCourse(data.course));

    $: course = data.course;
</script>

<Seo
    title={seoTitle(course)}
    description={seoDescription(course)}
    image={sanityImage(course.posterUrl, 1200) || "https://helix-ed.org/logo.png"}
/>

<JsonLd data={{
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    provider: { "@type": "Organization", name: "HelixEd", url: "https://helix-ed.org/" },
}} />

<CourseHero {course} />
<section class="body">
    <div class="inner">
        <CourseDetails {course} />
        <CourseSidebar {course} instructors={data.instructors} />
    </div>
</section>

<style lang="scss">
    .body {
        padding: 24px $section-x 88px;
        background: $surface;
        @media (max-width: $mobile-width) {
            padding: 8px 20px 64px;
        }
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        gap: 40px;
        align-items: flex-start;
        @media (max-width: $mobile-width) {
            gap: 20px;
        }
    }
</style>

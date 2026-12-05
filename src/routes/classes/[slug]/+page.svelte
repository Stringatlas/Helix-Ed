<script lang="ts">
    import { onMount } from "svelte";
    import Seo from "$lib/components/Seo.svelte";
    import JsonLd from "$lib/components/JsonLd.svelte";
    import { seedCourse } from "$lib/stores/stores";
    import CourseHero from "$lib/components/course/CourseHero.svelte";
    import CourseDetails from "$lib/components/course/CourseDetails.svelte";
    import CourseSidebar from "$lib/components/course/CourseSidebar.svelte";
    import type { PageData } from "./$types";

    // The load function 404s an unknown slug (see +error.svelte), so course is always set.
    export let data: PageData;

    onMount(() => seedCourse(data.course));

    $: course = data.course;
</script>

<Seo
    title={`${course.title}${course.season ? ` ${course.season}` : ""} | Helix-Ed`}
    description={`${course.title} at Helix-Ed — ${course.description}`}
    image={course.posterUrl || "https://helix-ed.org/logo.png"}
/>

<JsonLd data={{
    "@context": "https://schema.org",
    "@type": "Course",
    name: course.title,
    description: course.description,
    provider: { "@type": "Organization", name: "Helix-Ed", url: "https://helix-ed.org/" },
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

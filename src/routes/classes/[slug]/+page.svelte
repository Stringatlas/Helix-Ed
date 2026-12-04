<script lang="ts">
    import { page } from "$app/stores";
    import { onMount } from "svelte";
    import { courses } from "$lib/stores/stores";
    import type { Course } from "$lib/types";
    import CourseHero from "$lib/components/course/CourseHero.svelte";
    import CourseDetails from "$lib/components/course/CourseDetails.svelte";
    import CourseSidebar from "$lib/components/course/CourseSidebar.svelte";
    import StatePanel from "$lib/components/course/StatePanel.svelte";

    let slug: string | undefined;
    let course: Course | undefined;

    // The stores fill on the client. Until courses arrive we are "loading";
    // if they never do (fetch failure), give up after a while and show the
    // not-found state rather than spinning forever.
    let gaveUp = false;
    onMount(() => {
        const t = setTimeout(() => (gaveUp = true), 10000);
        return () => clearTimeout(t);
    });

    $: slug = $page.params.slug;
    $: course = $courses.find((c) => c.slug?.current == slug);
    $: loaded = $courses.length > 0 || gaveUp;
</script>

<svelte:head>
    {#if course}<title>{course.title} {course.season ?? ""} | Helix-Ed</title>{/if}
</svelte:head>

{#if course}
    <CourseHero {course} />
    <section class="body">
        <div class="inner">
            <CourseDetails {course} />
            <CourseSidebar {course} />
        </div>
    </section>
{:else if !loaded}
    <StatePanel busy>
        Loading course
        <svelte:fragment slot="body">One moment while we fetch the details.</svelte:fragment>
    </StatePanel>
{:else}
    <StatePanel>
        Course not found
        <svelte:fragment slot="body">
            Sorry, we couldn't find a course with the identifier: <strong>{slug}</strong>
        </svelte:fragment>
        <svelte:fragment slot="actions">
            <a class="primary" href="/enroll">View all courses <span class="arrow">→</span></a>
            <a class="ghost" href="/contact">Contact us</a>
        </svelte:fragment>
    </StatePanel>
{/if}

<style lang="scss">
    .body {
        padding: 24px $section-x 88px;
        background: $surface;
        @media (max-width: $mobile-width) {
            padding: 8px 20px 64px;
        }
    }
    .inner {
        max-width: 1240px;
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

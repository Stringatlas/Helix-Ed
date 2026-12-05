<script lang="ts">
    import { onMount } from "svelte";
    import Seo from "$lib/components/Seo.svelte";
    import JsonLd from "$lib/components/JsonLd.svelte";
    import { seedCourses } from "$lib/stores/stores";
    import type { PageData } from "./$types";
    import { reveal } from "$lib/actions/reveal";
    import EnrollHero from "$lib/components/enroll/EnrollHero.svelte";
    import OpenCourseCard from "$lib/components/enroll/OpenCourseCard.svelte";
    import ClosedCourseCard from "$lib/components/enroll/ClosedCourseCard.svelte";
    import EnrollCta from "$lib/components/enroll/EnrollCta.svelte";
    import { subjectKey, subjectLabel, seasonYear } from "$lib/components/enroll/subjectTints";
    import { subjectRank } from "$lib/components/enroll/courseText";

    export let data: PageData;

    onMount(() => seedCourses(data.courses));

    $: openCourses = data.openCourses;
    $: closedCourses = data.closedCourses;

    // Selected subject key (case-insensitive), or null for "All".
    let subject: string | null = null;

    // Distinct subjects among closed courses, grouped by normalized key, in the design order (then alphabetical). Copies only.
    $: subjects = [...new Map([...closedCourses].filter((c) => subjectKey(c.subject)).map((c) => [subjectKey(c.subject), subjectLabel(c.subject)])).entries()]
        .map(([key, label]) => ({ key, label }))
        .sort((a, b) => subjectRank(a.key) - subjectRank(b.key) || a.label.localeCompare(b.label));
    $: if (subject !== null && !subjects.some((s) => s.key === subject)) subject = null;
    // Newest season first; undated courses last; ties keep the original order.
    $: sortedClosed = [...closedCourses]
        .map((c, i) => ({ c, i, y: seasonYear(c.season) ?? -Infinity }))
        .sort((a, b) => b.y - a.y || a.i - b.i)
        .map((x) => x.c);
    $: shownClosed = sortedClosed.filter((c) => subject === null || subjectKey(c.subject) === subject);
</script>

<Seo title="Our Courses | Helix-Ed" description="Explore Helix-Ed's expertly crafted curriculum — interactive courses taught by instructors from top universities." />

<JsonLd data={{
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: [...openCourses, ...closedCourses].map((course, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: `https://helix-ed.org/classes/${encodeURIComponent(course.slug.current)}`,
        item: {
            "@type": "Course",
            name: course.title,
            description: course.description,
            provider: { "@type": "Organization", name: "Helix-Ed", url: "https://helix-ed.org/" },
        },
    })),
}} />

<main>
    <EnrollHero note={data.uiCopy?.enrollNote} />

    <section class="group open">
        <div class="inner">
            <div class="group-head">
                <div class="icon open-icon">
                    <svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96" /><path d="M172,104l-56,56-24-24" /></svg>
                </div>
                <div>
                    <h2>Registration open</h2>
                    <p class="count">
                        {#if openCourses.length === 0}No courses open right now{:else}{openCourses.length} {openCourses.length === 1 ? "course" : "courses"}{/if}
                    </p>
                </div>
            </div>
            {#if openCourses.length > 0}
                <div class="stack">
                    {#each openCourses as course (course.slug.current)}
                        <div use:reveal><OpenCourseCard {course} /></div>
                    {/each}
                </div>
            {:else}
                <div class="empty">
                    <div class="empty-icon">
                        <svg width="36" height="36" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="40" width="176" height="176" rx="8" /><path d="M176,24V56M80,24V56M40,88H216" /></svg>
                    </div>
                    <div class="empty-copy">
                        <h3>New courses are on the way</h3>
                        <p>Nothing is open for registration right now. Get in touch and we will let you know when the next courses open.</p>
                    </div>
                    <a href="/contact" class="empty-cta">Contact us</a>
                </div>
            {/if}
        </div>
    </section>

    <section class="group closed">
        <div class="inner">
            <div class="group-head spread">
                <div class="group-title">
                    <div class="icon closed-icon">
                        <svg width="24" height="24" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="104" width="176" height="112" rx="8" /><path d="M88,104V56a40,40,0,0,1,80,0v48" /></svg>
                    </div>
                    <div>
                        <h2>Registration closed</h2>
                        <p class="count">Registration has ended for these. Check back for future offerings.</p>
                    </div>
                </div>
                {#if subjects.length > 1}
                    <div class="chips" role="group" aria-label="Filter past courses by subject">
                        <button type="button" class="chip" class:on={subject === null} aria-pressed={subject === null} on:click={() => (subject = null)}>All</button>
                        {#each subjects as s (s.key)}
                            <button type="button" class="chip" class:on={subject === s.key} aria-pressed={subject === s.key} on:click={() => (subject = s.key)}>{s.label}</button>
                        {/each}
                    </div>
                {/if}
            </div>
            {#if shownClosed.length > 0}
                <div class="grid">
                    {#each shownClosed as course (course.slug.current)}
                        <ClosedCourseCard {course} />
                    {/each}
                </div>
            {:else}
                <p class="none">No past courses to show.</p>
            {/if}
        </div>
    </section>

    <EnrollCta />
</main>

<style lang="scss">
    main {
        background: $surface;
        color: $ink;
    }
    .group {
        &.open {
            @include section(32px, 24px);
        }
        &.closed {
            @include section(56px, 96px);
        }
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .group-head {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 22px;
        &.spread {
            flex-wrap: wrap;
            align-items: flex-end;
            justify-content: space-between;
            gap: 20px;
            margin-bottom: 24px;
        }
    }
    .group-title {
        display: flex;
        align-items: center;
        gap: 14px;
    }
    .icon {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 44px;
        height: 44px;
        border-radius: 14px;
        &.open-icon {
            background: #dcfce7;
            color: #15803d;
        }
        &.closed-icon {
            background: #e7ece6;
            color: $ink-muted;
        }
    }
    h2 {
        margin: 0;
        font-size: 28px;
        font-weight: 800;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 24px;
        }
    }
    .count {
        margin: 2px 0 0;
        font-size: 15px;
        color: $ink-faint;
    }
    .stack {
        display: flex;
        flex-direction: column;
        gap: 24px;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(360px, 100%), 1fr));
        gap: 18px;
    }
    .none {
        margin: 0;
        color: $ink-faint;
    }
    .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
    }
    .chip {
        font: inherit;
        font-weight: 600;
        font-size: 15px;
        min-height: 44px;
        padding: 0 18px;
        border-radius: $radius-pill;
        border: 1px solid $border-nav;
        background: #fff;
        color: $ink;
        cursor: pointer;
        transition: background 0.2s ease;
        &:hover {
            background: $surface-tint;
        }
        &.on {
            background: $ink;
            border-color: $ink;
            color: #fff;
        }
        &:focus-visible {
            outline: 3px solid $green-text;
            outline-offset: 2px;
        }
    }
    .empty {
        background: #fff;
        border: 1.5px dashed #86efac;
        border-radius: $radius-panel;
        padding: 44px;
        display: flex;
        flex-wrap: wrap;
        gap: 32px;
        align-items: center;
        @media (max-width: $mobile-width) {
            padding: 28px 20px;
            gap: 20px;
        }
    }
    .empty-icon {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 80px;
        height: 80px;
        border-radius: 22px;
        background: $surface-tint;
        color: #007a00;
    }
    .empty-copy {
        flex: 1 1 380px;
        h3 {
            margin: 0 0 8px;
            font-size: 26px;
            font-weight: 800;
        }
        p {
            margin: 0;
            font-size: 17px;
            line-height: 1.6;
            color: $ink-muted;
        }
    }
    .empty-cta {
        @include cta(large);
        font-size: 16px;
        padding: 14px 28px;
    }
</style>

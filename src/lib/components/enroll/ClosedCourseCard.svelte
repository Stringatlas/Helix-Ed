<script lang="ts">
    import type { Course } from "$lib/types";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";
    import { tintFor, subjectLabel } from "./subjectTints";

    export let course: Course;

    $: tint = tintFor(course.subject);
    $: label = subjectLabel(course.subject);
    $: href = "/classes/" + course.slug?.current;
</script>

<article class="card">
    <div class="top">
        <div class="tile" style="background: {tint.bg}; color: {tint.fg}">
            <SubjectIcon subject={course.subject ?? ""} size={28} />
        </div>
        <div class="titles">
            <p class="kicker" style="color: {tint.fg}">{label}{course.season ? ` · ${course.season}` : ""}</p>
            <h3><a {href}>{course.title}</a></h3>
        </div>
    </div>
    {#if course.content}<p class="desc">{course.content}</p>{/if}
    {#if course.dateRange}
        <p class="dates">
            <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="40" width="176" height="176" rx="8" /><path d="M176,24V56M80,24V56M40,88H216" /></svg>
            {course.dateRange}
        </p>
        {#if course.classTime}
            <p class="dates">
            <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96" /><polyline points="128 72 128 128 184 128" /></svg>
                {course.classTime}
            </p>
        {/if}
    {:else if course.dates}
        <p class="dates">
            <svg width="16" height="16" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="40" width="176" height="176" rx="8" /><path d="M176,24V56M80,24V56M40,88H216" /></svg>
            {course.dates}
        </p>
    {/if}
</article>

<style lang="scss">
    .card {
        @include card;
        padding: 26px;
        display: flex;
        flex-direction: column;
        gap: 12px;
        @media (max-width: $mobile-width) {
            padding: 20px;
        }
    }
    .top {
        display: flex;
        align-items: center;
        gap: 14px;
    }
    .tile {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 52px;
        height: 52px;
        border-radius: 15px;
    }
    .titles {
        min-width: 0;
    }
    .kicker {
        margin: 0 0 2px;
        font-size: 13px;
        font-weight: 700;
    }
    h3 {
        margin: 0;
        font-size: 20px;
        font-weight: 800;
        color: $ink;
        a {
            color: inherit;
            text-decoration: none;
            &:hover,
            &:focus-visible {
                text-decoration: underline;
            }
        }
    }
    .desc {
        margin: 0;
        flex: 1;
        font-size: 15px;
        line-height: 1.6;
        color: $ink-muted;
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        line-clamp: 4;
        overflow: hidden;
    }
    .dates {
        margin: 0;
        display: flex;
        align-items: flex-start;
        gap: 8px;
        font-size: 13px;
        color: $ink-faint;
        svg {
            flex-shrink: 0;
            margin-top: 1px;
        }
    }
</style>

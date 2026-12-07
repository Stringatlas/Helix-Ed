<script lang="ts">
    import type { Course } from "$lib/types";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";
    import { tintFor, subjectLabel } from "./subjectTints";
    import { boldSegments, summaryText, daysAndTime, classesLine } from "./courseText";

    export let course: Course;

    $: tint = tintFor(course.subject);
    $: label = subjectLabel(course.subject);
    $: href = "/classes/" + course.slug?.current;
    $: summary = summaryText(course);
    $: segments = boldSegments(summary);
    $: when = daysAndTime(course);
    $: classes = classesLine(course);
    $: dateText = course.dateRange || course.dates;
</script>

<article class="card">
    <div class="tile" style="background: {tint.bg}; color: {tint.fg}">
        <div class="badge"><SubjectIcon subject={course.subject ?? ""} size={52} /></div>
        <p>{label}{course.season ? ` · ${course.season}` : ""}</p>
    </div>
    <div class="body">
        <div class="status">
            <span class="pill"><span class="dot"></span>Registration open</span>
            {#if course.gradeLevel}<span class="grade">{course.gradeLevel}</span>{/if}
        </div>
        <h3>{course.title}</h3>
        {#if summary}
            <p class="desc">{#each segments as seg}{#if seg.bold}<strong>{seg.text}</strong>{:else}{seg.text}{/if}{/each}</p>
        {/if}
        <div class="facts">
            {#if dateText}
                <span>
                    <svg width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="40" y="40" width="176" height="176" rx="8" /><path d="M176,24V56M80,24V56M40,88H216" /></svg>
                    {dateText}
                </span>
            {/if}
            {#if when}
                <span>
                    <svg width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="128" cy="128" r="96" /><polyline points="128 72 128 128 184 128" /></svg>
                    {when}
                </span>
            {/if}
            {#if classes}
                <span>
                    <svg width="20" height="20" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="24" y="64" width="160" height="128" rx="8" /><polyline points="184 112 232 80 232 176 184 144" /></svg>
                    {classes}
                </span>
            {/if}
        </div>
        <div class="actions">
            <a {href} class="cta">View course <span class="arrow">→</span></a>
            {#if course.registrationForm}
                <a href={course.registrationForm} class="ghost">Register now</a>
            {/if}
        </div>
    </div>
</article>

<style lang="scss">
    .card {
        overflow: hidden;
        display: flex;
        flex-wrap: wrap;
        @include card(28px);
        @include lift(".badge");
    }
    .tile {
        flex: 0 0 260px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 14px;
        padding: 40px;
        min-height: 240px;
        p {
            margin: 0;
            font-weight: 700;
            font-size: 15px;
            text-align: center;
        }
        @media (max-width: $mobile-width) {
            flex-basis: 100%;
            min-height: 0;
            padding: 28px;
        }
    }
    .badge {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 112px;
        height: 112px;
        border-radius: 30px;
        background: #fff;
        box-shadow: 0 10px 30px rgba(4, 33, 12, 0.12);
    }
    .body {
        flex: 1 1 420px;
        min-width: 0;
        padding: 36px 40px;
        display: flex;
        flex-direction: column;
        gap: 16px;
        @media (max-width: $mobile-width) {
            padding: 24px 20px;
        }
    }
    .status {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
    }
    .grade {
        font-size: 14px;
        font-weight: 600;
        color: $ink-faint;
    }
    .pill {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 6px 12px;
        border-radius: $radius-pill;
        background: #dcfce7;
        color: #166534;
        font-size: 13px;
        font-weight: 700;
    }
    .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: $green-deep;
        animation: pulse 2s ease-in-out infinite;
    }
    @keyframes pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(0, 168, 0, 0.45); }
        50% { box-shadow: 0 0 0 7px rgba(0, 168, 0, 0); }
    }
    @media (prefers-reduced-motion: reduce) {
        .dot { animation: none; }
    }
    h3 {
        margin: 0;
        font-size: 34px;
        font-weight: 800;
        letter-spacing: -0.01em;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 28px;
        }
    }
    .desc {
        margin: 0;
        max-width: 640px;
        font-size: 17px;
        line-height: 1.6;
        color: $ink-muted;
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        line-clamp: 4;
        overflow: hidden;
        strong {
            color: $ink;
            font-weight: 700;
            &:nth-of-type(even) {
                color: #00a000;
            }
        }
    }
    .facts {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 24px;
        font-size: 15px;
        color: $ink-soft;
        span {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        svg {
            flex-shrink: 0;
            color: $green-text;
        }
    }
    .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 8px;
    }
    .cta {
        @include cta(large);
        font-size: 16px;
        padding: 14px 28px;
    }
    .ghost {
        display: inline-flex;
        align-items: center;
        font-size: 16px;
        font-weight: 700;
        padding: 13px 24px;
        border-radius: $radius-pill;
        border: 1.5px solid $ink;
        color: $ink;
        background: rgba(4, 33, 12, 0.04);
        text-decoration: none;
        transition: background 0.2s ease, transform 0.2s ease;
        &:hover,
        &:focus-visible {
            color: $ink;
            background: rgba(4, 33, 12, 0.08);
            transform: translateY(-1px);
        }
    }
</style>

<script lang="ts">
    import type { Course } from "$lib/types";
    import { capitalizeFirstLetter } from "$lib/util";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";
    import CoursePageGlyph from "$lib/components/icons/CoursePageGlyph.svelte";
    import { tintFor } from "./subjectTints";

    export let course: Course;

    $: tint = tintFor(course.subject);
    $: subjectLabel = (course.subject ?? "")
        .split(" ")
        .map(capitalizeFirstLetter)
        .join(" ");
</script>

<section style="--tint-fg: {tint.fg}">
    <div class="inner">
        <a class="back" href="/enroll"><CoursePageGlyph name="back" size={18} />All courses</a>
        <div class="row">
            <div class="mark" aria-hidden="true">
                <SubjectIcon subject={course.subject ?? ""} size={64} />
            </div>
            <div class="text">
                <div class="eyebrow-row">
                    <p class="eyebrow">{subjectLabel}{course.season ? ` · ${course.season}` : ""}</p>
                    <span class="status" class:open={course.registrationOpen}>
                        <span class="dot"></span>{course.registrationOpen ? "Registration open" : "Registration closed"}
                    </span>
                </div>
                <h1>{course.title}</h1>
                <div class="meta">
                    {#if course.dateRange}
                        <span><CoursePageGlyph name="calendar" />{course.dateRange}</span>
                        {#if course.classTime}
                            <span><CoursePageGlyph name="clock" />{course.classTime}</span>
                        {/if}
                    {:else if course.dates}
                        <span><CoursePageGlyph name="calendar" />{course.dates}</span>
                    {/if}
                    {#if course.meetingDays}
                        <span><CoursePageGlyph name={course.dateRange ? "repeat" : "clock"} />{course.meetingDays}</span>
                    {/if}
                    {#if course.classFormat}
                        <span><CoursePageGlyph name="video" />{course.classFormat}</span>
                    {/if}
                    {#if course.classCount}
                        <span><CoursePageGlyph name="book" />{course.classCount} classes</span>
                    {/if}
                    {#if course.gradeLevel}
                        <span><CoursePageGlyph name="cap" />{course.gradeLevel}</span>
                    {/if}
                </div>
            </div>
            {#if course.posterUrl}
                <img class="poster" src={course.posterUrl} alt={`${course.title} course poster`} />
            {/if}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        padding: 40px $section-x 64px;
        background: radial-gradient(circle at 80% 20%, #eff6ff 0%, $surface 55%);
        @media (max-width: $mobile-width) {
            padding: 24px 20px 40px;
        }
    }
    .inner {
        max-width: 1240px;
        margin: 0 auto;
    }
    .back {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-size: 15px;
        font-weight: 600;
        text-decoration: none;
        color: $ink-soft;
        margin-bottom: 28px;
        &:hover,
        &:focus-visible {
            color: $green-text;
        }
    }
    .row {
        display: flex;
        flex-wrap: wrap;
        gap: 40px;
        align-items: center;
        @media (max-width: $mobile-width) {
            gap: 24px;
        }
    }
    .mark {
        width: 132px;
        height: 132px;
        border-radius: 36px;
        background: #fff;
        color: var(--tint-fg);
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 14px 36px rgba(4, 33, 12, 0.12);
        flex-shrink: 0;
        @media (max-width: $mobile-width) {
            width: 88px;
            height: 88px;
            border-radius: 26px;
            :global(svg) {
                width: 44px;
                height: 44px;
            }
        }
    }
    .text {
        flex: 1 1 520px;
        min-width: 0;
        animation: rise 0.8s cubic-bezier(0.22, 1, 0.36, 1) both;
    }
    .eyebrow-row {
        display: flex;
        align-items: center;
        gap: 12px;
        flex-wrap: wrap;
        margin-bottom: 12px;
    }
    .eyebrow {
        margin: 0;
        font-size: 14px;
        font-weight: 700;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        color: var(--tint-fg);
    }
    .status {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 5px 12px;
        border-radius: $radius-pill;
        background: #fee2e2;
        color: #991b1b;
        font-size: 13px;
        font-weight: 700;
        .dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #dc2626;
        }
        &.open {
            background: #dcfce7;
            color: #166534;
            .dot {
                background: $green-deep;
                animation: dotPulse 2s ease-in-out infinite;
            }
        }
    }
    h1 {
        margin: 0 0 18px;
        font-size: 56px;
        line-height: 1.05;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: $ink;
        overflow-wrap: anywhere;
        @media (max-width: $mobile-width) {
            font-size: 36px;
        }
    }
    .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 28px;
        font-size: 16px;
        line-height: 1.5;
        color: $ink-soft;
        span {
            display: inline-flex;
            gap: 8px;
            align-items: flex-start;
            :global(svg) {
                flex-shrink: 0;
                margin-top: 1px;
                color: $green-text;
            }
        }
        @media (max-width: $mobile-width) {
            font-size: 15px;
        }
    }
    .poster {
        width: 220px;
        max-width: 100%;
        border-radius: 18px;
        box-shadow: 0 12px 32px rgba(4, 33, 12, 0.14);
        @media (max-width: $mobile-width) {
            width: 100%;
            max-width: 280px;
        }
    }
    @keyframes rise {
        from { opacity: 0; transform: translateY(14px); }
        to { opacity: 1; transform: none; }
    }
    @keyframes dotPulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(0, 168, 0, 0.45); }
        50% { box-shadow: 0 0 0 7px rgba(0, 168, 0, 0); }
    }
</style>

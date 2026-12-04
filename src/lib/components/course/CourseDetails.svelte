<script lang="ts">
    import type { Course } from "$lib/types";
    import { reveal } from "$lib/actions/reveal";
    import CoursePageGlyph from "$lib/components/icons/CoursePageGlyph.svelte";

    export let course: Course;

    const DEFAULT_FORMAT = "Small sized Zoom classes with recordings available for two months";

    // Some courses in Sanity repeat the description in `content`; don't show it twice.
    const normalize = (s: string | undefined) => (s ?? "").replace(/\s+/g, " ").trim();
    $: showContent = !!course.content && normalize(course.content) !== normalize(course.description);
</script>

<div class="col">
    <div class="card" use:reveal>
        <h2>About this course</h2>
        {#if course.description}
            <p class="lead">{course.description}</p>
        {/if}
        <div class="facts">
            {#if course.level}
                <div class="fact">
                    <span class="ic"><CoursePageGlyph name="book" /></span>
                    <div>
                        <p class="k">Level</p>
                        <p class="v">{course.level}</p>
                    </div>
                </div>
            {/if}
            {#if course.studentDescription}
                <div class="fact">
                    <span class="ic"><CoursePageGlyph name="cap" /></span>
                    <div>
                        <p class="k">Who should take this course</p>
                        <p class="v">{course.studentDescription}</p>
                    </div>
                </div>
            {/if}
            <div class="fact">
                <span class="ic"><CoursePageGlyph name="video" /></span>
                <div>
                    <p class="k">Class format</p>
                    <p class="v">{course.classFormat ?? DEFAULT_FORMAT}</p>
                </div>
            </div>
        </div>
    </div>
    {#if showContent}
        <div class="card" use:reveal>
            <h2>Course content</h2>
            <p class="body">{course.content}</p>
        </div>
    {/if}
</div>

<style lang="scss">
    .col {
        flex: 1 1 600px;
        min-width: 0;
        display: flex;
        flex-direction: column;
        gap: 20px;
    }
    .card {
        @include card(24px);
        padding: 36px;
        @media (max-width: $mobile-width) {
            padding: 24px 20px;
        }
    }
    h2 {
        margin: 0 0 12px;
        font-size: 26px;
        font-weight: 800;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 22px;
        }
    }
    .lead {
        margin: 0 0 22px;
        font-size: 17px;
        line-height: 1.6;
        color: $ink-muted;
        white-space: pre-line;
    }
    .body {
        margin: 0;
        font-size: 17px;
        line-height: 1.75;
        color: $ink-muted;
        white-space: pre-line;
    }
    .facts {
        display: grid;
        gap: 12px;
    }
    .fact {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        padding: 16px 18px;
        background: $surface;
        border: 1px solid #e3ede0;
        border-radius: $radius-tile;
    }
    .ic {
        flex: 0 0 36px;
        height: 36px;
        border-radius: 10px;
        background: $surface-tint;
        color: #007a00;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    .k {
        margin: 0 0 2px;
        font-size: 12px;
        font-weight: 700;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: $green-text;
    }
    .v {
        margin: 0;
        font-size: 16px;
        font-weight: 600;
        line-height: 1.5;
        color: $ink;
    }
</style>

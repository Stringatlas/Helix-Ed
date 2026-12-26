<script lang="ts">
    import type { Course } from "$lib/types";
    import CoursePageGlyph from "$lib/components/icons/CoursePageGlyph.svelte";
    import SupplyDemandDemo from "./SupplyDemandDemo.svelte";
    import { BIOBRAWL_PROMO } from "$lib/util";
    import { boldSegments, summaryText, formatLabel } from "$lib/components/enroll/courseText";

    export let course: Course;

    $: segments = boldSegments(summaryText(course));
    $: who = course.gradeLevel || course.studentDescription;
    $: format = formatLabel(course);
    $: content = course.content?.trim();
    $: isEconomics = course.subject?.toLowerCase().includes("econ") ?? false;
    $: isBiology = course.subject?.toLowerCase().includes("bio") ?? false;
</script>

<div class="col">
    <div class="card">
        <h2>About this course</h2>
        {#if segments.length}
            <p class="lead">{#each segments as seg}{#if seg.bold}<strong>{seg.text}</strong>{:else}{seg.text}{/if}{/each}</p>
        {/if}
        {#if course.level || who || format}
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
                {#if who}
                    <div class="fact">
                        <span class="ic"><CoursePageGlyph name="cap" /></span>
                        <div>
                            <p class="k">Who</p>
                            <p class="v">{who}</p>
                            {#if course.prerequisites}<p class="sub">{course.prerequisites}</p>{/if}
                        </div>
                    </div>
                {/if}
                {#if format}
                    <div class="fact">
                        <span class="ic"><CoursePageGlyph name="video" /></span>
                        <div>
                            <p class="k">Format</p>
                            <p class="v">{format}</p>
                        </div>
                    </div>
                {/if}
            </div>
        {/if}
    </div>
    {#if isEconomics}
        <div class="card">
            <h2>Try it: supply and demand</h2>
            <p class="lead">Drag the chart sideways or move the slider to shift demand, and watch where price and quantity settle.</p>
            <SupplyDemandDemo />
        </div>
    {/if}
    {#if content}
        <div class="card">
            <h2>Course content</h2>
            <p class="body">{content}</p>
        </div>
    {/if}
    {#if isBiology}
        <div class="card">
            <h2>Practice with BioBrawl</h2>
            <p class="body">BioBrawl is our online biology competition for grades 6–12. Try the <a href={BIOBRAWL_PROMO.practiceUrl}>biology buzzer practice questions</a> or work through a sample <a href={BIOBRAWL_PROMO.caseUrl}>biology case competition</a>.</p>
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
    .body a {
        color: $green-text;
        font-weight: 700;
        text-decoration: underline;
        text-underline-offset: 3px;

        &:hover {
            text-decoration-thickness: 2px;
        }
        &:focus-visible {
            outline: 2px solid currentColor;
            outline-offset: 3px;
            border-radius: 4px;
        }
    }
    .facts {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(200px, 100%), 1fr));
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
        font-weight: 700;
        line-height: 1.5;
        color: $ink;
    }
    .sub {
        margin: 2px 0 0;
        font-size: 14px;
        line-height: 1.4;
        color: $ink-faint;
    }
    .lead strong {
        color: $ink;
        font-weight: 700;
    }
</style>

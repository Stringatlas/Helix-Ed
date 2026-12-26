<script lang="ts">
    import Seo from "$lib/components/Seo.svelte";
    import JsonLd from "$lib/components/JsonLd.svelte";
    import CoursePageGlyph from "$lib/components/icons/CoursePageGlyph.svelte";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";
    import ClosedCourseCard from "$lib/components/enroll/ClosedCourseCard.svelte";
    import OpenCourseCard from "$lib/components/enroll/OpenCourseCard.svelte";
    import { tintFor } from "$lib/components/enroll/subjectTints";
    import { BIOBRAWL_PROMO } from "$lib/util";
    import type { PageData } from "./$types";

    export let data: PageData;

    $: ({ subject, open, past } = data);
    $: tint = tintFor(subject.key);
    // The open class if there is one, otherwise the last one taught.
    $: latest = open[0] ?? past[0];
    // Shown only when every class that season agrees: Precalculus and Calculus BC don't.
    $: sameSeason = [...open, ...past].filter((c) => c.season === latest?.season);
    $: shared = (key: "gradeLevel" | "level") => {
        const values = new Set(sameSeason.map((c) => c[key]?.trim()));
        return values.size === 1 ? [...values][0] : undefined;
    };
    $: grade = shared("gradeLevel");
    $: level = shared("level");
    $: url = `https://helix-ed.org/courses/${subject.slug}`;
</script>

<Seo
    title={`Online Summer ${subject.name} Class${grade ? `, ${grade}` : ""} | HelixEd`}
    description={`Live online summer ${subject.noun} for middle and high school students, taught by university students. See the topics, past classes and what's open now.`}
/>

<JsonLd data={{
    "@context": "https://schema.org",
    "@type": "Course",
    name: `Online summer ${subject.noun}`,
    description: subject.intro,
    url,
    provider: { "@type": "Organization", name: "HelixEd", url: "https://helix-ed.org/" },
}} />

<section class="hero" style="--tint-fg: {tint.fg}">
    <div class="inner">
        <a class="back" href="/enroll"><CoursePageGlyph name="back" size={18} />All courses</a>
        <div class="row">
            <div class="mark" aria-hidden="true"><SubjectIcon subject={subject.name} size={64} /></div>
            <div class="text">
                <h1>Online summer {subject.noun}</h1>
                <p class="intro">{subject.intro}</p>
                <div class="meta">
                    {#if grade}<span><CoursePageGlyph name="cap" />{grade}</span>{/if}
                    {#if level}<span><CoursePageGlyph name="book" />{level}</span>{/if}
                    <span><CoursePageGlyph name="video" />Live on Zoom</span>
                </div>
            </div>
        </div>
    </div>
</section>

<section class="block">
    <div class="inner">
        {#if open.length}
            <h2>Open for registration</h2>
            <div class="stack">
                {#each open as course (course.slug.current)}
                    <OpenCourseCard {course} />
                {/each}
            </div>
        {:else}
            <div class="next">
                <div>
                    <h2>Next class</h2>
                    <p>Registration is closed right now. Our courses usually run in the summer, and a new class shows up here when it opens.</p>
                </div>
                <a class="cta" href="/contact">Ask about the next class</a>
            </div>
        {/if}
    </div>
</section>

<section class="block">
    <div class="inner">
        <h2>What you'll learn</h2>
        <p class="lead">{subject.background}{#if subject.unitsNote}{" "}{subject.unitsNote}{/if}</p>
        <div class="units">
            {#each subject.units as unit (unit.name)}
                <div class="unit">
                    <h3>{unit.name}</h3>
                    <ul>{#each unit.topics as topic}<li>{topic}</li>{/each}</ul>
                </div>
            {/each}
        </div>
        {#if subject.key === "biology"}
            <p class="practice">
                Want to test yourself? Try our <a href={BIOBRAWL_PROMO.practiceUrl}>biology bowl practice questions</a>, or work
                through a sample <a href={BIOBRAWL_PROMO.caseUrl}>biology case competition</a>.
            </p>
        {/if}
    </div>
</section>

{#if past.length}
    <section class="block last">
        <div class="inner">
            <h2>Past {subject.name.toLowerCase()} classes</h2>
            <p class="lead">Each page has the full description, schedule and syllabus from that session.</p>
            <div class="past">
                {#each past as course (course.slug.current)}
                    <ClosedCourseCard {course} />
                {/each}
            </div>
        </div>
    </section>
{/if}

<style lang="scss">
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .hero {
        padding: 40px $section-x 56px;
        background: radial-gradient(circle at 80% 20%, #eff6ff 0%, $surface 55%);
        @media (max-width: $mobile-width) {
            padding: 24px 20px 36px;
        }
    }
    .back {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 28px;
        font-size: 15px;
        font-weight: 600;
        text-decoration: none;
        color: $ink-soft;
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
        flex-shrink: 0;
        box-shadow: 0 14px 36px rgba(4, 33, 12, 0.12);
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
    }
    h1 {
        margin: 0 0 16px;
        font-size: 52px;
        line-height: 1.08;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 34px;
        }
    }
    .intro {
        margin: 0 0 20px;
        max-width: 720px;
        font-size: 19px;
        line-height: 1.6;
        color: $ink-muted;
        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
    }
    .meta {
        display: flex;
        flex-wrap: wrap;
        gap: 10px 28px;
        font-size: 16px;
        color: $ink-soft;
        span {
            display: inline-flex;
            align-items: center;
            gap: 8px;
        }
        :global(svg) {
            flex-shrink: 0;
            color: $green-text;
        }
    }
    .block {
        padding: 0 $section-x 64px;
        background: $surface;
        @media (max-width: $mobile-width) {
            padding: 0 20px 48px;
        }
        &.last {
            padding-bottom: 96px;
        }
    }
    h2 {
        margin: 0 0 12px;
        font-size: 30px;
        font-weight: 800;
        color: $ink;
        @media (max-width: $mobile-width) {
            font-size: 25px;
        }
    }
    .lead {
        margin: 0 0 24px;
        font-size: 17px;
        line-height: 1.6;
        color: $ink-muted;
    }
    .stack {
        display: grid;
        gap: 24px;
        margin-top: 24px;
    }
    .next {
        @include forest-surface;
        display: flex;
        flex-wrap: wrap;
        gap: 24px 40px;
        align-items: center;
        justify-content: space-between;
        padding: 40px;
        border-radius: $radius-panel;
        @media (max-width: $mobile-width) {
            padding: 28px 24px;
        }
        > div {
            flex: 1 1 420px;
        }
        h2 {
            color: #fff;
        }
        p {
            margin: 0;
            font-size: 17px;
            line-height: 1.6;
            color: #d9efdf;
        }
    }
    .cta {
        @include cta(large);
        font-size: 17px;
        padding: 15px 30px;
    }
    .units,
    .past {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(340px, 100%), 1fr));
        gap: 20px;
    }
    .unit {
        @include card;
        padding: 26px;
    }
    h3 {
        margin: 0 0 10px;
        font-size: 20px;
        font-weight: 800;
        color: $ink;
    }
    ul {
        margin: 0;
        padding-left: 20px;
        font-size: 16px;
        line-height: 1.7;
        color: $ink-muted;
    }
    .practice {
        margin: 28px 0 0;
        font-size: 17px;
        line-height: 1.6;
        color: $ink-muted;
        a {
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
    }
</style>

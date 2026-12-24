<script lang="ts">
    import { capitalizeFirstLetter } from "$lib/util";
    import DitherMotif from "$lib/components/DitherMotif.svelte";

    export let featuredSubjects: string[] = [];

    const fallbackSubjects = ["Math", "Physics", "Chemistry", "Biology", "Economics"];

    // Picture background and ink per lowercased subject.
    const tints: Record<string, { bg: string; fg: string }> = {
        math: { bg: "#eaf3e6", fg: "#007a00" },
        physics: { bg: "#eff6ff", fg: "#1d4ed8" },
        chemistry: { bg: "#fff7ed", fg: "#c2410c" },
        biology: { bg: "#fdf4ff", fg: "#a21caf" },
        economics: { bg: "#eef2ff", fg: "#4338ca" },
        "computer science": { bg: "#f0fdfa", fg: "#0f766e" },
    };
    const neutral = { bg: "#eaf3e6", fg: "#007a00" };

    // The tile under the cursor, a finger or the keyboard moves faster.
    let lively = "";

    $: hasData = featuredSubjects.length > 0;
    $: subjects = hasData ? featuredSubjects : fallbackSubjects;
</script>

<section id="courses">
    <div class="inner">
        <div class="head">
            <div class="intro">
                <h2>Start with the fundamentals</h2>
            </div>
            <a href="/enroll" class="cta">See course details &amp; enroll</a>
        </div>
        <div class="row">
            {#each subjects as s (s)}
                {@const key = s.toLowerCase()}
                {@const t = tints[key] ?? neutral}
                <a
                    class="tile"
                    href={hasData ? `/subjects/${key}` : "/enroll"}
                    on:pointerenter={() => (lively = key)}
                    on:pointerleave={() => (lively = "")}
                    on:focus={() => (lively = key)}
                    on:blur={() => (lively = "")}
                >
                    <span class="picture" style="background: {t.bg}">
                        <DitherMotif subject={key} color={t.fg} lively={lively === key} />
                    </span>
                    <h3>{capitalizeFirstLetter(s)}</h3>
                    <p>Online intro course</p>
                </a>
            {/each}
        </div>
    </div>
</section>

<style lang="scss">
    section {
        @include section(72px, 96px);
    }
    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }
    .head {
        display: flex;
        flex-wrap: wrap;
        justify-content: space-between;
        align-items: flex-end;
        gap: 20px;
        margin-bottom: 36px;
    }
    .intro {
        max-width: 680px;
    }
    h2 {
        @include section-title;
        margin-bottom: 14px;
    }
    .cta {
        @include cta(large);
        font-size: 17px;
        padding: 14px 28px;
    }
    .row {
        display: grid;
        grid-template-columns: repeat(5, 1fr);
        gap: 20px;
        @media (max-width: $mobile-width) {
            grid-template-columns: repeat(2, 1fr);
            gap: 14px;
        }
    }
    .tile {
        display: block;
        color: $ink;
        text-decoration: none;
        &:hover h3 {
            text-decoration: underline;
            text-decoration-thickness: 2px;
            text-underline-offset: 4px;
        }
        &:focus-visible {
            outline: 3px solid $green-text;
            outline-offset: 6px;
            border-radius: $radius-tile;
        }
    }
    .picture {
        position: relative;
        display: block;
        aspect-ratio: 1;
        overflow: hidden;
        border-radius: $radius-tile;
        margin-bottom: 16px;
    }
    // In pairs on phones: an odd one out takes the whole row.
    @media (max-width: $mobile-width) {
        .tile:last-child:nth-child(odd) {
            grid-column: 1 / -1;

            .picture {
                aspect-ratio: 2;
            }
        }
    }
    h3 {
        margin: 0 0 4px;
        font-size: 21px;
        font-weight: 800;
    }
    p {
        margin: 0;
        font-size: 15px;
        color: $ink-muted;
    }
</style>

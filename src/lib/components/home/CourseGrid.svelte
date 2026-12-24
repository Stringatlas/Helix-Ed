<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import { capitalizeFirstLetter } from "$lib/util";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";

    export let featuredSubjects: string[] = [];

    const fallbackSubjects = ["Math", "Physics", "Chemistry", "Biology", "Economics"];

    // Tile tint (bg) and icon color per lowercased subject.
    const tints: Record<string, { bg: string; fg: string }> = {
        math: { bg: "#eaf3e6", fg: "#007a00" },
        physics: { bg: "#eff6ff", fg: "#1d4ed8" },
        chemistry: { bg: "#fff7ed", fg: "#c2410c" },
        biology: { bg: "#fdf4ff", fg: "#a21caf" },
        economics: { bg: "#eef2ff", fg: "#4338ca" },
        "computer science": { bg: "#f0fdfa", fg: "#0f766e" },
    };
    const neutral = { bg: "#eaf3e6", fg: "#007a00" };

    $: hasData = featuredSubjects.length > 0;
    $: subjects = hasData ? featuredSubjects : fallbackSubjects;
</script>

<section id="courses">
    <div class="inner">
        <div class="head">
            <div class="intro">
                <h2>Start with the fundamentals</h2>
            </div>
            <a href="/enroll" class="cta">See course details &amp; enroll <span class="arrow">→</span></a>
        </div>
        <div class="row">
            {#each subjects as s, i (s)}
                {@const key = s.toLowerCase()}
                {@const label = capitalizeFirstLetter(s)}
                {@const t = tints[key] ?? neutral}
                <a class="tile" href={hasData ? `/subjects/${key}` : "/enroll"} use:reveal={{ delay: i * 80 }}>
                    <span class="icon" style="background: {t.bg}; color: {t.fg}">
                        <SubjectIcon subject={label} size={30} />
                    </span>
                    <h3>{label} <span class="arrow" aria-hidden="true">→</span></h3>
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
        @include card;
        @include lift(".icon :global(svg)", ".arrow");
        display: block;
        padding: 30px;
        color: $ink;
        text-decoration: none;
        @media (max-width: $mobile-width) {
            padding: 20px;
        }
        &:focus-visible {
            outline: 3px solid $green-text;
            outline-offset: 3px;
        }
    }
    .icon {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 60px;
        height: 60px;
        border-radius: $radius-tile;
        margin-bottom: 18px;
    }
    h3 {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        margin: 0 0 6px;
        font-size: 21px;
        font-weight: 800;
    }
    h3 .arrow {
        color: $green-text;
        font-size: 18px;
    }
    p {
        margin: 0;
        font-size: 15px;
        color: $ink-muted;
    }
</style>

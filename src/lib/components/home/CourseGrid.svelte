<script lang="ts">
    import { featuredSubjects } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
    import { capitalizeFirstLetter } from "$lib/util";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";

    const fallbackSubjects = ["Math", "Physics", "Chemistry", "Biology", "Economics"];

    // Tile tint (bg) and icon color per lowercased subject.
    const tints: Record<string, { bg: string; fg: string }> = {
        math: { bg: "#eaf3e6", fg: "#007a00" },
        physics: { bg: "#eff6ff", fg: "#1d4ed8" },
        chemistry: { bg: "#fff7ed", fg: "#c2410c" },
        biology: { bg: "#fdf4ff", fg: "#a21caf" },
        economics: { bg: "#eef2ff", fg: "#4338ca" },
    };
    const neutral = { bg: "#eaf3e6", fg: "#007a00" };

    $: hasData = !!$featuredSubjects && $featuredSubjects.length > 0;
    $: subjects = hasData ? $featuredSubjects : fallbackSubjects;
</script>

<section id="courses">
    <div class="inner">
        <div class="head">
            <div class="intro">
                <p class="eyebrow">Summer courses</p>
                <h2>Start with the fundamentals</h2>
                <p class="lede">Each course is taught by a university student who recently mastered the subject and knows what makes it click.</p>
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
                    <h3>{label}</h3>
                    <p>Intro course</p>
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
        max-width: 1240px;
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
    .eyebrow {
        @include eyebrow;
        margin: 0 0 10px;
    }
    h2 {
        @include section-title;
        margin-bottom: 14px;
    }
    .lede {
        margin: 0;
        font-size: 18px;
        line-height: 1.6;
        color: $ink-muted;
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
        @include lift;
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
        margin: 0 0 6px;
        font-size: 21px;
        font-weight: 800;
    }
    p {
        margin: 0;
        font-size: 15px;
        color: $ink-muted;
    }
</style>

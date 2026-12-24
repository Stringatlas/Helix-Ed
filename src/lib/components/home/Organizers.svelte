<script lang="ts">
    import BuzzerRound from "$lib/components/icons/BuzzerRound.svelte";
    import PastResults from "$lib/components/icons/PastResults.svelte";
    import WhoRunsIt from "$lib/components/icons/WhoRunsIt.svelte";
    import ReadingPapers from "$lib/components/icons/ReadingPapers.svelte";

    const chips = [
        { label: "Science Bowl", icon: BuzzerRound },
        { label: "USABO", icon: PastResults },
        { label: "EMTs", icon: WhoRunsIt },
        { label: "Research, incl. UCSF", icon: ReadingPapers },
    ];
</script>

<section class="organizers">
    <div class="inner">
        <div class="copy">
            <h2>Organized by university students</h2>
            <ul class="bullets">
                <li><span class="ck"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"><polyline points="40 144 96 200 224 72" /></svg></span><span>Mostly <strong>pre-med UC Berkeley</strong> students, including a <strong>UCSF clinical research coordinator</strong></span></li>
                <li><span class="ck"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"><polyline points="40 144 96 200 224 72" /></svg></span><span>The competition <strong class="hi">we wish we had</strong> in high school</span></li>
            </ul>
            <a class="about" href="https://helix-ed.org/about-us">About HelixEd</a>
        </div>
        <ul class="chips">
            {#each chips as chip}
                <li class="chip">
                    <span class="tile"><svelte:component this={chip.icon} size={30} /></span>
                    <strong>{chip.label}</strong>
                </li>
            {/each}
        </ul>
    </div>
</section>

<style lang="scss">
    .organizers {
        @include dk-section(72px);
    }

    .inner {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        align-items: center;
        gap: 64px;
        max-width: calc(var(--content-max) + 160px);
        margin: 0 auto;

        @media (max-width: $mobile-width) {
            grid-template-columns: minmax(0, 1fr);
            gap: 32px;
        }
    }

    h2 {
        @include dk-section-title;
    }

    .bullets {
        list-style: none;
        margin: 0 0 24px;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 12px;
        font-size: 17px;
        line-height: 1.5;
        color: $dk-muted;

        li {
            display: flex;
            gap: 12px;
            align-items: flex-start;
        }

        strong {
            color: $dk-text;
        }

        .hi {
            color: $dk-accent;
        }

        .ck {
            flex: 0 0 26px;
            height: 26px;
            margin-top: 1px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            background: rgba(60, 255, 90, 0.12);
            color: $dk-accent;
        }
    }

    .about {
        font-size: 16px;
        font-weight: 600;
        color: $dk-accent;
        text-decoration: none;

        &:hover {
            text-decoration: underline;
        }

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 4px;
            border-radius: 4px;
        }
    }

    .chips {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 16px;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .chip {
        @include dk-card;
        @include dk-lift;
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 22px;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            padding: 16px;
        }
    }

    // The icons move only while their card is hovered or focused.
    .chip:not(:hover):not(:focus-within) :global(.icon .g) {
        animation: none;
    }

    .tile {
        display: inline-flex;
        flex-shrink: 0;
        color: $dk-accent;
    }
</style>

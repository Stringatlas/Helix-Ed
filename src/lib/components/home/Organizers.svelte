<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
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
        <div class="copy" use:reveal>
            <h2>Organized by university students</h2>
            <p>
                BioBrawl is organized by HelixEd, a team of primarily pre-med UC Berkeley students with backgrounds in Science Bowl, USABO, emergency medical services and research, including a clinical research coordinator at UCSF. We created the competition we wish had been available to us in high school.
            </p>
            <a class="about" href="https://helix-ed.org/about-us">About HelixEd →</a>
        </div>
        <ul class="chips">
            {#each chips as chip, i}
                <li class="chip" use:reveal={{ delay: i * 80 }}>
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
        max-width: 1400px;
        margin: 0 auto;

        @media (max-width: $mobile-width) {
            grid-template-columns: minmax(0, 1fr);
            gap: 32px;
        }
    }

    h2 {
        @include dk-section-title;
    }

    p {
        margin: 0 0 24px;
        font-size: 17px;
        line-height: 1.8;
        letter-spacing: 0.4px;
        color: $dk-muted;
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
        padding: 22px;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            padding: 16px;
        }
    }

    .tile {
        display: inline-flex;
        margin-bottom: 10px;
        color: $dk-accent;
    }
</style>

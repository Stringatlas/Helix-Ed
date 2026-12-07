<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import { BIOBRAWL_PROMO, isBioBrawlRegistrationOpen } from "$lib/util";

    const registrationOpen = isBioBrawlRegistrationOpen();
    import SummerCourses from "$lib/components/icons/SummerCourses.svelte";
    import PastResults from "$lib/components/icons/PastResults.svelte";
</script>

<section class="programs">
    <div class="inner">
        <h2>Two ways to grow as a young scientist</h2>
        <div class="grid">
            <div class="card light" use:reveal>
                <div class="head">
                    <div class="tile"><SummerCourses size={34} /></div>
                    <div>
                        <p class="label">Every summer</p>
                        <h3>Summer courses</h3>
                    </div>
                </div>
                <p class="text">
                    <strong>Math, physics, chemistry, biology &amp; economics.</strong> A strong start before the school year.
                </p>
                <a class="link" href="/#courses">Explore summer courses <span class="arrow" aria-hidden="true">→</span></a>
            </div>
            <div class="card dark" use:reveal={{ delay: 80 }}>
                <div class="head">
                    <div class="tile"><PastResults size={34} /></div>
                    <div>
                        <p class="label">Every winter</p>
                        <h3>BioBrawl competition</h3>
                    </div>
                </div>
                <p class="text">
                    Our annual online biology competition for grades 6–12.{#if registrationOpen}{" "}Registration for BioBrawl {BIOBRAWL_PROMO.year} is open now.{/if}
                </p>
                <a class="link" href={BIOBRAWL_PROMO.url}>Learn about BioBrawl <span class="arrow" aria-hidden="true">→</span></a>
            </div>
        </div>
    </div>
</section>

<style lang="scss">
    .programs {
        @include section(88px, 40px);
    }

    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }

    h2 {
        @include section-title;
        margin-bottom: 40px;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 24px;

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }

    .card {
        @include lift(".tile :global(svg)", ".arrow");
        border-radius: $radius-panel;
        padding: 40px;
        display: flex;
        flex-direction: column;

        @media (max-width: $mobile-width) {
            padding: 28px 24px;
        }
    }

    .light {
        @include card($radius-panel);
        .label {
            color: $green-text;
        }
        .text {
            color: $ink-muted;
        }
        .tile {
            background: $ink;
        }
        .link {
            color: $green-text;
        }
    }

    .dark {
        @include forest-surface;
        .label {
            color: $green-glow;
        }
        .text {
            color: #bbf7d0;
        }
        .tile {
            background: rgba(124, 252, 138, 0.12);
        }
        .link {
            color: #7cfc8a;
        }
    }

    .head {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 20px;
    }

    .tile {
        width: 64px;
        height: 64px;
        border-radius: 18px;
        color: $green-glow;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    .label {
        margin: 0 0 4px;
        font-size: 14px;
        font-weight: 700;
    }

    h3 {
        margin: 0;
        font-size: 28px;
        font-weight: 800;

        @media (max-width: $mobile-width) {
            font-size: 24px;
        }
    }

    .text {
        margin: 0 0 24px;
        font-size: 17px;
        line-height: 1.6;
        flex: 1;

        strong {
            color: $ink;
        }
    }

    .link {
        font-weight: 700;
        font-size: 16px;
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
</style>

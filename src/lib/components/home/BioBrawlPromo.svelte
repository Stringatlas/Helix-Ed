<script lang="ts">
    import { reveal } from "$lib/actions/reveal";
    import { BIOBRAWL_PROMO, isBioBrawlRegistrationOpen } from "$lib/util";

    const registrationOpen = isBioBrawlRegistrationOpen();
</script>

<section id="biobrawl" class="promo">
    <div class="panel" use:reveal>
        <div class="logo-tile">
            <img src="/images/biobrawl.webp" alt="BioBrawl Biology Bowl logo" width="600" height="417" />
        </div>
        <div class="text">
            <h2>{registrationOpen ? BIOBRAWL_PROMO.headline : `BioBrawl ${BIOBRAWL_PROMO.year}`}</h2>
            <p>{#each BIOBRAWL_PROMO.body as seg}{#if seg.em}<strong>{seg.t}</strong>{:else}{seg.t}{/if}{/each}</p>
            <div class="row">
                <a class="bb-cta" href={BIOBRAWL_PROMO.url}>{registrationOpen ? "BioBrawl details & registration" : "Learn about BioBrawl"} <span class="arrow">→</span></a>
                {#if registrationOpen}
                    <span class="note">{BIOBRAWL_PROMO.deadlineNote}</span>
                {/if}
            </div>
        </div>
    </div>
</section>

<style lang="scss">
    .promo {
        @include section(24px, 16px);
    }

    .panel {
        @include forest-surface(78% 40%);
        max-width: var(--content-max);
        margin: 0 auto;
        border-radius: $radius-panel + 4px;
        padding: 48px;
        display: flex;
        flex-wrap: wrap;
        gap: 48px;
        align-items: center;

        @media (max-width: 1030px) {
            justify-content: center;
            text-align: center;
        }
        @media (max-width: 600px) {
            padding: 32px 24px;
            gap: 32px;
        }
    }

    .logo-tile {
        flex: 0 1 320px;
        min-width: 0;
        background: #fff;
        border-radius: 24px;
        padding: 20px;

        img {
            width: 100%;
            height: auto;
            display: block;
        }
    }

    .text {
        flex: 1 1 440px;
        min-width: 0;
    }

    h2 {
        margin: 0 0 16px;
        font-size: 34px;
        font-weight: 800;
        letter-spacing: -0.01em;
        color: #fff;

        @media (max-width: 600px) {
            font-size: 28px;
        }
    }

    p {
        margin: 0 0 24px;
        font-size: 19px;
        line-height: 1.5;
        color: #d9efdf;

        strong {
            font-weight: 700;
            color: $green-glow;
        }
    }

    .row {
        display: flex;
        gap: 14px;
        flex-wrap: wrap;
        align-items: center;

        @media (max-width: 1030px) {
            justify-content: center;
        }
    }

    .bb-cta {
        @include cta(large);
        font-size: 22px;
        padding: 20px 46px;
        background: linear-gradient(135deg, #5dff6e 0%, #00e000 55%, #00c400 100%);
        color: #02140a;
        border: 2px solid #b6ffbf;

        &:hover,
        &:focus-visible {
            color: #02140a;
        }
        &:focus-visible {
            outline: 3px solid #fff;
            outline-offset: 3px;
        }

        @media (max-width: 600px) {
            font-size: 18px;
            padding: 16px 30px;
            white-space: nowrap;
        }

        @media (prefers-reduced-motion: no-preference) {
            animation: pulse 2.4s ease-in-out infinite;

            &:hover,
            &:focus-visible {
                animation: none;
            }
        }
    }

    .note {
        font-size: 15px;
        color: #7f9b86;
    }

    @keyframes pulse {
        0%,
        100% {
            box-shadow: 0 0 0 0 rgba(60, 255, 90, 0.55), 0 6px 22px rgba(0, 224, 0, 0.45);
        }
        50% {
            box-shadow: 0 0 0 14px rgba(60, 255, 90, 0), 0 6px 30px rgba(0, 224, 0, 0.65);
        }
    }
</style>

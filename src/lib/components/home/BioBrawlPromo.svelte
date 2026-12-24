<script lang="ts">
    import DitherLight from "$lib/components/DitherLight.svelte";
    import TiltLogo from "$lib/components/TiltLogo.svelte";
    import { BIOBRAWL_PROMO, isBioBrawlRegistrationOpen } from "$lib/util";

    const registrationOpen = isBioBrawlRegistrationOpen();
</script>

<section id="biobrawl" class="promo">
    <div class="panel">
        <DitherLight behind=".stag" />
        <div class="mascot">
            <TiltLogo class="stag" src="/images/biobrawl-stag.webp" alt="BioBrawl's stag mascot" width={480} height={488} />
        </div>
        <div class="text">
            <h2>{registrationOpen ? BIOBRAWL_PROMO.headline : `BioBrawl ${BIOBRAWL_PROMO.year}`}</h2>
            <p>{#each BIOBRAWL_PROMO.body as seg}{#if seg.em}<strong>{seg.t}</strong>{:else}{seg.t}{/if}{/each}</p>
            <div class="row">
                <a class="bb-cta" href={BIOBRAWL_PROMO.url}>{registrationOpen ? "BioBrawl details & registration" : "Learn about BioBrawl"}</a>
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
        position: relative;
        overflow: hidden;
        @include forest-surface;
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

    .mascot {
        position: relative;
        flex: 0 1 320px;
        display: flex;
        justify-content: center;

        :global(.stag) {
            width: 230px;

            @media (max-width: 600px) {
                width: 200px;
            }
        }
    }

    .text {
        position: relative;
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
            font-size: 17px;
            padding: 16px 22px;
            white-space: nowrap;
        }
    }

    .note {
        font-size: 15px;
        color: #7f9b86;
    }
</style>

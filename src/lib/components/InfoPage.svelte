<script lang="ts">
    /** Page shell with the dark hero and stag. Fill it with <PageSection>s. */
    import TiltLogo from "$lib/components/TiltLogo.svelte";

    export let title: string;
    export let lede = "";
</script>

<div class="page">
    <section class="hero">
        <div class="art" aria-hidden="true">
            <TiltLogo class="stag" src="/images/biobrawl-stag.webp" width={480} height={488} />
        </div>
        <div class="hero-inner">
            <div class="copy">
                <h1>{title}</h1>
                {#if lede}<p class="lede">{lede}</p>{/if}
                <slot name="actions" />
            </div>
        </div>
    </section>
    <slot />
</div>

<style lang="scss">
    .page {
        font-family: Montserrat, sans-serif;
        color: $dk-body;
        background: $dk-page-bg;
    }

    .hero {
        position: relative;
        overflow: hidden;
        padding: 88px $dk-section-x;
        background: $dk-forest-deep;

        @media (max-width: $mobile-width) {
            padding: 48px 20px;
        }
    }

    .hero-inner {
        position: relative;
        z-index: 2;
        // Spans the hero, so let hovers fall through to the stag behind it.
        pointer-events: none;
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .copy {
        max-width: 760px;
        pointer-events: auto;
    }

    .art {
        position: absolute;
        inset: 0 $dk-section-x 0 auto;
        width: 30%;
        display: flex;
        align-items: center;
        justify-content: center;

        @media (max-width: 1000px) {
            display: none;
        }
    }

    .art :global(.stag) {
        width: 230px;
        height: auto;
    }

    h1 {
        margin: 0;
        font-size: 48px;
        line-height: 1.15;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 32px;
        }
    }

    .lede {
        max-width: 640px;
        margin: 18px 0 0;
        font-size: 19px;
        line-height: 1.55;

        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
    }
</style>

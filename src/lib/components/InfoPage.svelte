<script lang="ts">
    /** Reading page with a plain hero: used by the case competition and practice pages. */
    export let title: string;
    export let lede = "";
</script>

<div class="page">
    <section class="hero">
        <div class="hero-inner">
            <h1>{title}</h1>
            {#if lede}<p class="lede">{lede}</p>{/if}
        </div>
    </section>
    <div class="body"><div class="body-inner"><slot /></div></div>
</div>

<style lang="scss">
    .page {
        min-height: 100svh;
        font-family: Montserrat, sans-serif;
        color: $dk-body;
        background: $dk-page-bg;
    }

    .hero {
        padding: 88px 6% 72px;
        background: $dk-forest-deep;

        @media (max-width: $mobile-width) {
            padding: 48px 20px 40px;
        }
    }

    .hero-inner,
    .body-inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }

    h1 {
        margin: 0;
        max-width: 860px;
        font-size: 48px;
        line-height: 1.15;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 32px;
        }
    }

    .lede {
        max-width: 720px;
        margin: 20px 0 0;
        font-size: 20px;
        line-height: 1.6;
        color: $dk-body;

        @media (max-width: $mobile-width) {
            font-size: 18px;
        }
    }

    .body {
        padding: 64px 6% 96px;

        @media (max-width: $mobile-width) {
            padding: 40px 20px 64px;
        }

        :global(section) {
            margin-bottom: 64px;
            scroll-margin-top: 96px;
        }

        :global(section:last-child) {
            margin-bottom: 0;
        }

        :global(h2) {
            margin: 0 0 16px;
            font-size: 30px;
            line-height: 1.25;
            font-weight: 700;
            color: $dk-text;

            @media (max-width: $mobile-width) {
                font-size: 25px;
            }
        }

        :global(h3) {
            margin: 28px 0 8px;
            font-size: 20px;
            font-weight: 700;
            color: $dk-text;
        }

        :global(p),
        :global(li) {
            max-width: 720px;
            font-size: 17px;
            line-height: 1.65;
        }

        :global(p) {
            margin: 0 0 16px;
        }

        :global(ul),
        :global(ol) {
            margin: 0 0 16px;
            padding-left: 24px;
        }

        :global(li) {
            margin-bottom: 8px;
        }

        :global(strong) {
            color: $dk-text;
        }

        :global(a:not(.cta)) {
            color: $dk-accent;
            font-weight: 600;
        }

        :global(a:focus-visible),
        :global(summary:focus-visible) {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
            border-radius: 4px;
        }

        :global(.cta) {
            @include dk-cta;
        }
    }
</style>

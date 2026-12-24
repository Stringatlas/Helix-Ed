<script lang="ts">
    /** One full-width section: centered title, optional intro, content at site width. */
    export let title: string;
    export let intro = "";
    export let id: string | undefined = undefined;
    /** Tinted background, to alternate with its neighbours. */
    export let band = false;
</script>

<section {id} class:band>
    <h2>{title}</h2>
    {#if intro}<p class="intro">{intro}</p>{/if}
    <div class="inner"><slot /></div>
</section>

<style lang="scss">
    section {
        scroll-margin-top: 72px;
        @include dk-section(80px);
    }

    .band {
        background: $dk-band;
        border-top: 1px solid $dk-band-border;
        border-bottom: 1px solid $dk-band-border;
    }

    h2 {
        @include dk-section-title(center);

        & {
            margin-bottom: 16px;
        }
    }

    .intro {
        max-width: 760px;
        margin: 0 auto;
        font-size: 18px;
        line-height: 1.6;
        text-align: center;

        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
    }

    .inner {
        max-width: var(--content-max);
        margin: 40px auto 0;

        @media (max-width: $mobile-width) {
            margin-top: 28px;
        }
    }
</style>

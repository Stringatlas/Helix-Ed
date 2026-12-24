<script lang="ts">
    /*
        Pins the "under" slot while the "over" slot slides up across it with
        rounded top corners, like adobe.com's product pages.

            <StickyStack offset={0}>
                <Hero slot="under" />
                <NextSection slot="over" />
            </StickyStack>

        The under slot scrolls normally until its bottom reaches the bottom of
        the viewport (or its top reaches `offset`, if it is shorter than the
        screen), then holds still. Stacks nest: an over slot can itself be a
        StickyStack. Under prefers-reduced-motion both slots scroll normally.
    */
    /** px from the top of the viewport where a short under slot pins. The nav hides on scroll, so 0. */
    export let offset = 0;
    /** corner radius of the over slot's top edge */
    export let radius = 36;
    /** the over slot's background; it must be opaque to cover the under slot */
    export let background = "linear-gradient(135deg, #03140a 0%, #052611 50%, #0a3317 100%)";

    let underHeight = 0;
    let viewport = 0;

    // Before hydration both are 0, so the server renders top: 0px, which is
    // where the under slot sits anyway until the page scrolls.
    $: top = Math.min(offset, viewport - underHeight);
</script>

<svelte:window bind:innerHeight={viewport} />

<div class="stack">
    <div class="under" bind:clientHeight={underHeight} style="top: {top}px">
        <slot name="under" />
    </div>
    <div class="over" style="--r: {radius}px; background: {background}">
        <slot name="over" />
    </div>
</div>

<style lang="scss">
    .under {
        position: sticky;
        z-index: 0;
    }

    .over {
        position: relative;
        z-index: 1;
        border-radius: var(--r) var(--r) 0 0;
        // clip, not hidden: hidden would make this a scroll container and
        // break any sticky element nested inside it.
        overflow: clip;
        border-top: 1px solid rgba(124, 252, 138, 0.22);
        box-shadow: 0 -24px 60px rgba(1, 14, 5, 0.55);
    }

    .over:empty {
        display: none;
    }

    @media (prefers-reduced-motion: reduce) {
        .under {
            position: relative;
            top: auto !important;
        }
    }
</style>

<script lang="ts">
    import TiltLogo from "$lib/components/TiltLogo.svelte";
    import DitherLight from "$lib/components/DitherLight.svelte";
    import { currentEvent } from "$lib/stores/stores";
    import { registrationOpen, registerHref } from "$lib/registration";
    import { newTabAttrs } from "$lib/util";

    $: closed = !$registrationOpen;
    $: eventName = $currentEvent?.name ?? "BioBrawl";
</script>

<section class="hero">
    <DitherLight behind=".stag" />
    <div class="main">
        <div class="art" aria-hidden="true">
            <TiltLogo class="stag" src="/images/biobrawl-stag.webp" width={480} height={488} />
        </div>
        <div class="copy">
            <h1>
                <span class="nb">Biology, the way it works</span><br />
                <span class="nb">in the <span class="hl">real world</span></span>
            </h1>
            {#if closed}
                <a href="/" class="cta secondary">Registration info</a>
            {:else}
                <a href={$registerHref} {...newTabAttrs($registerHref)} class="cta">Register now!</a>
            {/if}
            {#if closed}
                <p class="line">Registration for {eventName} is closed</p>
            {/if}
        </div>
    </div>
    <a href="#why" class="cue" aria-label="Scroll down to Why BioBrawl">
        Competition details
        <span class="chev">
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6" /></svg>
        </span>
    </a>
</section>

<style lang="scss">
    .hero {
        position: relative;
        overflow: hidden;
        padding: 16px 0 36px;
        background: $dk-forest-deep; // flat: the light is DitherLight's
    }

    .main {
        position: relative;
        min-height: 500px;
        display: flex;
        align-items: center;
        padding: 0 6%;

        // Big monitors: line the hero text up with the content column below it.
        @media (min-width: 1680px) {
            padding: 0 calc((100% - var(--content-max)) / 2);
        }

        @media (max-width: $mobile-width) {
            flex-direction: column-reverse;
            justify-content: center;
            min-height: 0;
            padding: 24px 20px 0;
            text-align: center;
        }
    }

    .art {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 58%;

        @media (min-width: 1680px) {
            right: calc((100% - var(--content-max)) / 2);
            width: calc(var(--content-max) * 0.58);
        }
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;

        @media (max-width: $mobile-width) {
            position: relative;
            width: 100%;
            height: 220px;
            margin-top: 8px;
        }
    }

    .art :global(.stag) {
        position: relative;
        width: 380px;
        height: auto;

        @media (max-width: $mobile-width) {
            width: 190px;
        }
    }

    .copy {
        position: relative;
        z-index: 2;
        max-width: 760px;

        @media (max-width: $mobile-width) {
            display: flex;
            flex-direction: column;
            align-items: center;
        }
    }

    h1 {
        margin: 0 0 44px;
        font-size: 48px;
        line-height: 1.18;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 32px;
            margin-bottom: 28px;
        }
    }

    .nb {
        white-space: nowrap;

        @media (max-width: $small-phone-width) {
            white-space: normal;
        }
    }

    .hl {
        color: $dk-accent;
    }

    .cta {
        @include dk-cta(large);

        @media (max-width: $mobile-width) {
            font-size: 19px;
            padding: 16px 34px;
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }

        &.secondary {
            background: transparent;
            color: $dk-text;
            border: 2px solid $dk-green-border;
            box-shadow: none;
            font-size: 18px;
            padding: 14px 34px;
        }
    }

    .line {
        margin: 24px 0 0;
        font-size: 16px;
        color: $dk-muted;
    }


    .cue {
        position: relative;
        width: max-content;
        margin: 8px auto 0;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        padding: 8px 16px;
        color: $dk-body;
        font-size: 15px;
        font-weight: 600;
        text-decoration: none;

        &:hover {
            text-decoration: none;
            color: $dk-text;

            .chev {
                background: rgba(60, 255, 90, 0.12);
            }
        }

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 2px;
            border-radius: 12px;
        }
    }

    .chev {
        display: flex;
        width: 44px;
        height: 44px;
        border-radius: 50%;
        border: 1.5px solid rgba(60, 255, 90, 0.6);
        align-items: center;
        justify-content: center;
        color: $dk-accent;
    }

    @media (prefers-reduced-motion: no-preference) {
        .art :global(.stag) {
            animation: stagFloat 6s ease-in-out infinite;
        }
    }

    @keyframes stagFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
    }
</style>

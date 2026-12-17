<script lang="ts">
    import TiltLogo from "$lib/components/TiltLogo.svelte";
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
    import { registrationOpen, registerHref } from "$lib/registration";
    import { newTabAttrs } from "$lib/util";

    $: event = $currentEvent;
    $: reg = event?.registration;
    $: isOpen = $registrationOpen;
    // "Jan. 9, 2027 at 11:59 PM PT" -> "Jan 9"
    $: deadline = (reg?.closes ?? "").split(",")[0].replace(".", "").trim();
    $: facts = [
        event?.grades ? `Grades ${event.grades}` : "",
        event?.teamSize ? `teams of ${event.teamSize}` : "",
        "fully online",
        event?.registrationFee != null ? `$${event.registrationFee} deposit, refunded` : "",
    ]
        .filter(Boolean)
        .join(" · ");
</script>

<section class="final">
    <div class="band" use:reveal>
        <div class="glow" aria-hidden="true"></div>
        <TiltLogo class="stag" src="/images/biobrawl-stag.webp" width={96} height={98} />
        {#if isOpen}
            <h2>Registration closes {deadline}</h2>
            <p>{facts}</p>
            <a class="cta" href={$registerHref} {...newTabAttrs($registerHref)}>Register your team <span class="arrow">→</span></a>
        {:else}
            <h2>Registration for {event?.name ?? "BioBrawl"} is closed</h2>
            <p>{facts}</p>
            <a class="cta" href="/">Learn more <span class="arrow">→</span></a>
        {/if}
    </div>
</section>

<style lang="scss">
    .final {
        @include dk-section(32px);
        padding-bottom: 96px;

        @media (max-width: $mobile-width) {
            padding-bottom: 64px;
        }
    }

    .band {
        @include dk-card;
        position: relative;
        overflow: hidden;
        max-width: var(--content-max);
        margin: 0 auto;
        padding: 56px 32px;
        text-align: center;
        background: radial-gradient(circle at 50% 0%, $dk-forest 0%, $dk-forest-deep 70%);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);

        @media (max-width: $mobile-width) {
            padding: 40px 20px;
        }
    }

    .glow {
        position: absolute;
        top: -40%;
        left: 50%;
        width: 70%;
        height: 80%;
        transform: translateX(-50%);
        background: radial-gradient(circle, rgba(0, 224, 0, 0.25) 0%, transparent 70%);
        pointer-events: none;

        @media (prefers-reduced-motion: no-preference) {
            animation: glow 7s ease-in-out infinite;
        }
    }

    .band :global(.stag) {
        position: relative;
        width: 96px;
        height: auto;
        margin-bottom: 12px;

        @media (prefers-reduced-motion: no-preference) {
            animation: stagFloat 6s ease-in-out infinite;
        }
    }

    h2,
    p,
    .cta {
        position: relative;
    }

    h2 {
        @include dk-section-title(center);
        margin-bottom: 12px;
    }

    p {
        margin: 0 0 30px;
        font-size: 17px;
        color: $dk-muted;
    }

    .cta {
        @include dk-cta(large);

        @media (max-width: $mobile-width) {
            font-size: 18px;
            padding: 16px 32px;
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }
    }

    @keyframes glow {
        0%,
        100% {
            opacity: 0.75;
            transform: translateX(-50%) scale(1);
        }
        50% {
            opacity: 1;
            transform: translateX(-50%) scale(1.08);
        }
    }

    @keyframes stagFloat {
        0%,
        100% {
            transform: translateY(0);
        }
        50% {
            transform: translateY(-10px);
        }
    }
</style>

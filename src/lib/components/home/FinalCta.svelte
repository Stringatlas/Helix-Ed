<script lang="ts">
    import TiltLogo from "$lib/components/TiltLogo.svelte";
    import DitherLight from "$lib/components/DitherLight.svelte";
    import { currentEvent } from "$lib/stores/stores";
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
    ].filter(Boolean);
</script>

<section class="final">
    <div class="band">
        <DitherLight behind=".stag" />
        <TiltLogo class="stag" src="/images/biobrawl-stag.webp" width={480} height={488} />
        {#if isOpen}
            <h2>Registration closes {deadline}</h2>
            <p class="facts">{#each facts as fact}<span>{fact}</span>{/each}</p>
            <a class="cta" href={$registerHref} {...newTabAttrs($registerHref)}>Register your team</a>
        {:else}
            <h2>Registration for {event?.name ?? "BioBrawl"} is closed</h2>
            <p class="facts">{#each facts as fact}<span>{fact}</span>{/each}</p>
            <a class="cta" href="/">Learn more</a>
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
        background: $dk-forest-deep; // flat: the light is DitherLight's

        @media (max-width: $mobile-width) {
            padding: 40px 20px;
        }
    }

    .band :global(.stag) {
        position: relative;
        width: 150px;
        height: auto;
        margin: 0 auto 20px;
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

    .facts {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 4px 20px;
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
</style>

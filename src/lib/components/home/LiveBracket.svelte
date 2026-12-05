<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
</script>

{#if $currentEvent?.live}
    <section id="bracket" class="bracket">
        <div class="wrap" use:reveal>
            <h2>{$currentEvent.name} is Live!</h2>
            <p class="sub">View The Competition Bracket</p>
            <iframe
                title="Elimination bracket"
                src={$currentEvent.results?.eliminationBracket}
                loading="lazy"
            ></iframe>
        </div>
    </section>
{/if}

<style lang="scss">
    .bracket {
        @include dk-section($band: true);
    }

    .wrap {
        max-width: var(--content-max);
        margin: 0 auto;
    }

    h2 {
        @include dk-section-title;
        margin-bottom: 12px;
    }

    .sub {
        margin: 0 0 32px;
        font-size: 18px;
        line-height: 1.6;
        color: $dk-muted;
    }

    iframe {
        display: block;
        width: 100%;
        height: 80vh;
        min-height: 600px;
        background: $dk-card;
        border: 1px solid $dk-card-border;
        border-radius: $dk-radius-card;
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);

        @media (max-width: $mobile-width) {
            height: 60vh;
            min-height: 400px;
        }
    }
</style>

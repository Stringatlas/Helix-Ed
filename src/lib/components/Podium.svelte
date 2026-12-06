<script lang="ts">
    import type { Place } from '$lib/types';

    export let places: Place[] = [];
    export let first: string | undefined = undefined;
    export let second: string | undefined = undefined;
    export let third: string | undefined = undefined;

    $: resolvedPlaces = (
        places.length
            ? places
            : [
                  { rank: 1, team: first || 'TBD' },
                  { rank: 2, team: second || 'TBD' },
                  { rank: 3, team: third || 'TBD' }
              ]
    ).slice().sort((a, b) => a.rank - b.rank) as Place[];

    $: runnersUp = resolvedPlaces.filter((place) => place.rank > 3);
    // Always show all three steps; a rank with no recorded team reads "—" / "Not recorded".
    $: orderedPodium = [2, 1, 3].map((rank) => {
        const place = resolvedPlaces.find((p) => p.rank === rank);
        return { rank, place, recorded: place !== undefined };
    });

    function formatAward(award: string) {
        return award.startsWith('$') ? award : `$${award}`;
    }
</script>

<div class="results">
    <div class="podium-stage" role="list" aria-label="Top places">
        {#each orderedPodium as { rank, place, recorded } (rank)}
            <div class="column" data-place={rank} role="listitem">
                {#if rank === 1}
                    <div class="crown" aria-hidden="true">
                        <svg width="44" height="44" viewBox="0 0 256 256" fill="currentColor"><path d="M32,80l40,56,56-88,56,88,40-56-24,120H56Z"></path></svg>
                    </div>
                {/if}
                <p class="team-name">{recorded ? place?.team || 'TBD' : '—'}</p>
                {#if !recorded}
                    <p class="award">Not recorded</p>
                {:else if place?.award != null}
                    <p class="award">{formatAward(place.award)}</p>
                {/if}
                <div class="block"><span class="place-number">{rank}</span></div>
            </div>
        {/each}
    </div>

    {#if runnersUp.length}
        <section class="runners-up" aria-labelledby="runners-up-title">
            <h3 id="runners-up-title" class="sr-only">Runner-ups</h3>
            <div class="runner-list">
                {#each runnersUp as place (place.rank)}
                    <div class="runner" data-place={place.rank}>
                        <span class="runner-rank">{place.rank}</span>
                        <span class="runner-team">{place.team || 'TBD'}</span>
                        {#if place.award != null}
                            <span class="runner-award">{formatAward(place.award)}</span>
                        {/if}
                    </div>
                {/each}
            </div>
        </section>
    {/if}
</div>

<style lang="scss">
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        overflow: hidden;
        clip: rect(0, 0, 0, 0);
        white-space: nowrap;
        border: 0;
    }

    .podium-stage {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        gap: 18px;
        max-width: 900px;
        margin: 26px auto 0;
        border-bottom: 2px solid rgba(60, 255, 90, 0.4);
    }

    .column {
        flex: 1 1 0;
        min-width: 0;
        max-width: 300px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-end;
    }

    .crown {
        display: flex;
        margin-bottom: 6px;
        color: #facc15;
    }

    .team-name {
        margin: 0 0 4px;
        max-width: 100%;
        overflow-wrap: anywhere;
        font-size: 22px;
        font-weight: 700;
        line-height: 1.25;
        text-align: center;
        color: $dk-text;
    }

    .award {
        margin: 0 0 14px;
        font-size: 16px;
        font-weight: 600;
        color: $dk-accent;
    }

    .block {
        box-sizing: border-box;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        width: 100%;
        padding-top: 18px;
        border-radius: 18px 18px 0 0;
        transform-origin: bottom;
        animation: podium-rise 0.9s cubic-bezier(0.22, 1, 0.36, 1) both;
    }

    .place-number {
        font-size: 54px;
        font-weight: 800;
        line-height: 1.1;
        color: rgba(2, 20, 10, 0.75);
    }

    [data-place="1"] .block {
        height: 160px;
        background: linear-gradient(180deg, #fde047, #eab308);
        box-shadow: 0 0 40px rgba(250, 204, 21, 0.25);
    }

    [data-place="2"] .block {
        height: 120px;
        background: linear-gradient(180deg, #e5e7eb, #9ca3af);
        box-shadow: 0 0 40px rgba(229, 231, 235, 0.15);
    }

    [data-place="3"] .block {
        height: 90px;
        background: linear-gradient(180deg, #f0a46b, #b45309);
        box-shadow: 0 0 40px rgba(240, 164, 107, 0.15);
    }

    .runners-up {
        max-width: 640px;
        margin: 32px auto 0;
    }

    .runner-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .runner {
        @include dk-card;
        display: flex;
        align-items: center;
        gap: 16px;
        min-width: 0;
        padding: 14px 20px;
        border-radius: 14px;
    }

    .runner-rank {
        font-weight: 800;
        color: $dk-accent;
    }

    .runner-team {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
        font-weight: 600;
        color: $dk-text;
    }

    .runner-award {
        color: $dk-muted;
    }

    @media (prefers-reduced-motion: no-preference) {
        .crown {
            animation: crown 3s ease-in-out infinite;
        }
    }

    @keyframes podium-rise {
        from {
            opacity: 0;
            transform: scaleY(0.2);
        }
        to {
            opacity: 1;
            transform: none;
        }
    }

    @keyframes crown {
        0%, 100% { transform: translateY(0) rotate(-4deg); }
        50% { transform: translateY(-6px) rotate(4deg); }
    }

    @media (max-width: $mobile-width) {
        .podium-stage {
            gap: 8px;
        }

        .team-name {
            font-size: 15px;
        }

        .award {
            margin-bottom: 10px;
            font-size: 14px;
        }

        .crown svg {
            width: 32px;
            height: 32px;
        }

        .place-number {
            font-size: 40px;
        }

        [data-place="1"] .block { height: 130px; }
        [data-place="2"] .block { height: 100px; }
        [data-place="3"] .block { height: 75px; }
    }

    @media (prefers-reduced-motion: reduce) {
        .block {
            animation: none;
        }
    }
</style>

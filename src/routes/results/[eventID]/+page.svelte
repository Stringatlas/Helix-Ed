<script lang="ts">
    import { tick } from 'svelte';
    import type { PageData } from './$types';
    import Seo from '$lib/components/Seo.svelte';
    import Bracket from '$lib/components/Bracket.svelte';
    import Podium from '$lib/components/Podium.svelte';
    import Fireworks from '$lib/components/live/Fireworks.svelte';

    export let data: PageData;

    let activeDivision = 0;

    $: snapshot = data.archive.kind === 'snapshot' ? data.archive.snapshot : null;
    $: legacy = data.archive.kind === 'legacy' ? data.archive.legacy : null;
    $: eventData = data.archive.kind === 'snapshot' ? data.archive.snapshot : data.archive.legacy;
    $: years = data.years ?? [];
    $: currentYear = String(snapshot?.eventID ?? legacy?.year ?? '');
    $: divisions = snapshot?.results.divisions ?? legacy?.divisions ?? [];
    $: if (activeDivision >= divisions.length) activeDivision = 0;

    async function handleTabKey(event: KeyboardEvent, index: number) {
        let next = index;

        if (event.key === 'ArrowRight') next = (index + 1) % divisions.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + divisions.length) % divisions.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = divisions.length - 1;
        else return;

        event.preventDefault();
        activeDivision = next;
        await tick();
        document.getElementById(`division-tab-${next}`)?.focus();
    }
</script>

<Seo
    title="{(eventData?.name ?? 'BioBrawl').replace(/Bio Brawl/g, 'BioBrawl')} Results | BioBrawl by HelixEd"
    description={`Results and participation record for ${eventData?.name ?? 'BioBrawl'}.`}
    path={`/results/${snapshot?.eventID ?? legacy?.year}`}
/>

<div class="results-page">
    <section class="hero">
        <div class="art" aria-hidden="true">
            <div class="glow"></div>
            <svg class="trophy" width="180" height="180" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"><path d="M56,56V112a72,72,0,0,0,144,0V56Z"></path><line x1="96" y1="224" x2="160" y2="224"></line><line x1="128" y1="184" x2="128" y2="224"></line><path d="M200,128h8a32,32,0,0,0,32-32V80a8,8,0,0,0-8-8H200"></path><path d="M56,128H48A32,32,0,0,1,16,96V80a8,8,0,0,1,8-8H56"></path></svg>
        </div>
        <div class="hero-inner">
            <h1>BioBrawl Biology Bowl Past Results</h1>
            {#if years.length}
                <nav class="chips" aria-label="Competition year">
                    {#each years as year (year)}
                        <a
                            href={`/results/${year}`}
                            class="chip"
                            class:on={year === currentYear}
                            aria-current={year === currentYear ? 'page' : undefined}
                        >{year}</a>
                    {/each}
                </nav>
            {/if}
        </div>
    </section>

    <section class="winners-section">
        <Fireworks />
        <div class="wrap">
            <h2 class="section-title">Congratulations to our <span class="year">{currentYear}</span> winners!</h2>

            {#if divisions.length}
                {@const division = divisions[activeDivision]}
                {#if divisions.length === 1}
                    <p class="division-title">{division.name}</p>
                {/if}
                <div
                    id={`division-panel-${activeDivision}`}
                    class="division-panel"
                    role="tabpanel"
                    aria-labelledby={divisions.length > 1
                        ? `division-tab-${activeDivision}`
                        : undefined}
                    tabindex="0"
                >
                    {#key activeDivision}
                        <Podium places={division.places} />
                    {/key}
                </div>
                <div class="controls">
                    {#if divisions.length > 1}
                        <div class="division-tabs" role="tablist" aria-label="Competition divisions">
                            {#each divisions as division, index (division.name)}
                                <button
                                    id={`division-tab-${index}`}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeDivision === index}
                                    aria-controls={`division-panel-${index}`}
                                    tabindex={activeDivision === index ? 0 : -1}
                                    class="tab"
                                    class:on={activeDivision === index}
                                    on:click={() => (activeDivision = index)}
                                    on:keydown={(event) => handleTabKey(event, index)}
                                >
                                    {division.name}
                                </button>
                            {/each}
                        </div>
                    {/if}
                    <a class="detail-link" href="#details">See detailed results ↗</a>
                </div>
            {:else}
                <p class="empty">Placements were not recorded.</p>
                <div class="controls"><a class="detail-link" href="#details">See detailed results ↗</a></div>
            {/if}
        </div>
    </section>

    <section class="closing">
        <div class="wrap">
            <div class="card thanks">
                <div class="icon-tile">
                    <svg aria-hidden="true" width="30" height="30" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"><path d="M128,216S24,160,24,94A54,54,0,0,1,128,73.2,54,54,0,0,1,232,94C232,160,128,216,128,216Z"></path></svg>
                </div>
                <h2>Thank you to everyone for participating</h2>
                <p>See you at <a class="inline-link" href="/register">BioBrawl 2027</a>.</p>
            </div>
        </div>
    </section>

    <section class="extras" id="details" aria-label="Detailed results">
        <div class="wrap stack">
            <h2 class="details-title">{eventData.name} · detailed results</h2>
            <p class="details-meta">{eventData.date} · {eventData.location ?? 'Online on Zoom'}</p>
            {#if snapshot?.results.description}
                <p class="event-description">{snapshot.results.description}</p>
            {/if}
            {#if snapshot}
                <section aria-label="Participation" class="card participation">
                    <h2>Participation</h2>
                    <p>{snapshot.participation.teamsPlayed} teams played · {snapshot.participation.studentsPlayed} students played · {snapshot.participation.schools.length} schools · {snapshot.participation.statesRepresented} states</p>
                    <p>{snapshot.participation.teamsRegistered} teams registered · {snapshot.participation.studentsRostered} students rostered</p>
                    <p>Schools: {snapshot.participation.schools.join(', ')}</p>
                    <p>States: {snapshot.participation.states.join(', ')}</p>
                    {#each snapshot.participation.divisionBreakdown as group}
                        <p>{group.division}: {group.teams} teams · {group.students} students</p>
                    {/each}
                </section>
                {#each snapshot.results.bracketData as division (division.division)}
                    <Bracket {division} />
                {/each}
                {#if snapshot.individualAwards?.length}
                    <section aria-label="Individual awards" class="card">
                        <h2>Individual awards</h2>
                        <ul>{#each snapshot.individualAwards as award}
                            <li>{award.recipient} · {award.team} · {award.division} · {award.scope}{award.category ? ` · ${award.category}` : ''}{award.coAward ? ' · Shared award' : ''}</li>
                        {/each}</ul>
                    </section>
                {/if}
                <section class="card provenance" aria-label="Results provenance">
                    <h2>About this record</h2>
                    <p>Computed {snapshot.provenance.computedAt} by {snapshot.provenance.computedBy}. Verified matches only.</p>
                    <p class="source-reference">Source: {snapshot.provenance.sourceEventLog}</p>
                    {#if snapshot.provenance.notes}<p>{snapshot.provenance.notes}</p>{/if}
                    {#if snapshot.provenance.unverifiedYear}<p>Historical participation figures have not been independently verified.</p>{/if}
                    <a class="ghost" href={`/data/results/${snapshot.eventID}.json`}>Download results JSON</a>
                </section>
            {:else if legacy}
                <section class="card provenance" aria-label="Historical record limitations">
                    <h2>About this historical record</h2>
                    <p>These placements were preserved from the previous site. Participation totals and match-by-match results have not been independently verified.</p>
                    <p>The original bracket is available as an external historical source; it is not part of this archived page.</p>
                    <a class="ghost" href={legacy.bracketUrl} target="_blank" rel="noopener noreferrer">Open historical bracket source <span aria-hidden="true">↗</span></a>
                    <details><summary>Source details</summary><p>{legacy.provenance.source}</p><p>Revision: {legacy.provenance.revision}</p></details>
                </section>
            {/if}
        </div>
    </section>
</div>

<style lang="scss">
    .results-page {
        min-width: 0;
        color: $dk-body;
        background: $dk-page-bg;
    }

    .wrap {
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .hero {
        position: relative;
        overflow: hidden;
        padding: 56px 6%;
        background: $dk-hero-bg;

        @media (max-width: $mobile-width) {
            padding: 40px 20px;
        }
    }

    .art {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 40%;
        display: flex;
        align-items: center;
        justify-content: center;
        pointer-events: none;

        @media (max-width: $mobile-width) {
            width: 100%;
            opacity: 0.2;
        }
    }

    .glow {
        position: absolute;
        width: 110%;
        height: 120%;
        background: radial-gradient(circle, rgba(0, 224, 0, 0.24) 0%, transparent 65%);
        filter: blur(45px);
    }

    .trophy {
        position: relative;
        color: $dk-accent;
        opacity: 0.85;
        filter: drop-shadow(0 0 24px rgba(0, 224, 0, 0.4));
    }

    @media (prefers-reduced-motion: no-preference) {
        .glow {
            animation: glow 7s ease-in-out infinite;
        }
    }

    @keyframes glow {
        0%, 100% { opacity: 0.75; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.08); }
    }

    .hero-inner {
        position: relative;
        z-index: 2;
        max-width: var(--content-max);
        margin: 0 auto;
    }

    h1 {
        margin: 0 0 24px;
        font-size: 48px;
        line-height: 1.15;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 34px;
        }
    }

    .chips,
    .division-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
    }

    .chip,
    .tab {
        box-sizing: border-box;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        min-height: 44px;
        padding: 10px 24px;
        border: 1px solid rgba(0, 224, 0, 0.45);
        border-radius: $dk-radius-pill;
        background: transparent;
        color: $dk-body;
        font: inherit;
        font-size: 15px;
        font-weight: 600;
        text-decoration: none;
        cursor: pointer;
        transition: background 0.2s ease;

        &:hover {
            background: rgba(60, 255, 90, 0.08);
            text-decoration: none;
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 2px;
        }

        &.on {
            background: $dk-green;
            border-color: $dk-green;
            color: $dk-on-green;
        }
    }

    .winners-section {
        position: relative;
        padding: 64px 6% 40px;

        @media (max-width: $mobile-width) {
            padding: 48px 20px 24px;
        }
    }

    .section-title {
        margin: 0 0 22px;
        font-size: 36px;
        font-weight: 700;
        text-align: center;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 28px;
        }
    }

    .year {
        color: $dk-accent;
    }

    .controls {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 12px;
        max-width: 900px;
        margin: 24px auto 0;
    }

    .detail-link {
        margin-left: auto;
        padding: 10px 0;
        font-size: 15px;
        font-weight: 600;
        color: $dk-accent;
        text-decoration: none;

        &:hover {
            text-decoration: underline;
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 2px;
        }
    }

    .inline-link {
        font-weight: 600;
        color: $dk-accent;
        text-decoration: underline;
    }

    .division-title {
        margin: 0 0 22px;
        font-size: 18px;
        font-weight: 600;
        text-align: center;
        color: $dk-accent;
    }

    .division-panel:focus {
        outline: none;
    }

    .division-panel:focus-visible {
        outline: 2px solid $dk-accent;
        outline-offset: 8px;
    }

    .empty {
        text-align: center;
        color: $dk-muted;
    }

    .extras {
        padding: 24px 6% 96px;
        scroll-margin-top: 24px;

        @media (max-width: $mobile-width) {
            padding: 24px 20px 64px;
        }
    }

    .details-title {
        margin: 0;
        font-size: 28px;
        font-weight: 700;
        color: $dk-text;
    }

    .details-meta,
    .event-description {
        margin: 0;
        font-size: 16px;
        line-height: 1.6;
        color: $dk-muted;
    }

    .stack {
        display: flex;
        flex-direction: column;
        gap: 24px;
        min-width: 0;
    }

    .closing {
        padding: 40px 6% 56px;

        @media (max-width: $mobile-width) {
            padding: 32px 20px 40px;
        }
    }

    .card {
        @include dk-card;
        padding: 36px;
        min-width: 0;

        @media (max-width: $mobile-width) {
            padding: 26px 22px;
        }

        h2 {
            margin: 0 0 12px;
            font-size: 22px;
            font-weight: 700;
            color: $dk-text;
        }

        p {
            margin: 0 0 12px;
            font-size: 15px;
            line-height: 1.6;
            color: $dk-muted;
        }

        ul {
            margin: 0;
            padding-left: 20px;
            color: $dk-muted;
            font-size: 15px;
            line-height: 1.7;
        }
    }

    .thanks {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 12px;
        text-align: center;

        h2 {
            margin: 6px 0 0;
            font-size: 26px;
        }

        p {
            margin: 0;
            font-size: 16px;
        }

    }

    .icon-tile {
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
        width: 60px;
        height: 60px;
        border-radius: 16px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
    }

    .source-reference {
        overflow-wrap: anywhere;
        font-size: 14px;
    }

    .ghost {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        padding: 11px 20px;
        border: 1.5px solid rgba(60, 255, 90, 0.6);
        border-radius: $dk-radius-pill;
        background: rgba(60, 255, 90, 0.04);
        color: $dk-text;
        font-size: 15px;
        font-weight: 600;
        text-decoration: none;
        transition: background 0.2s ease;

        &:hover {
            background: rgba(60, 255, 90, 0.12);
            text-decoration: none;
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 2px;
        }
    }

    details {
        margin-top: 18px;
        font-size: 14px;
        color: #7fb08b;

        summary {
            min-height: 32px;
            cursor: pointer;
        }

        p {
            margin: 8px 0 0;
            font-size: 14px;
            color: #7fb08b;
        }
    }
</style>

<script lang="ts">
    import TiltLogo from "$lib/components/TiltLogo.svelte";
    import FaqCard from "$lib/components/FaqCard.svelte";
    import Icon from "$lib/components/faq/Icon.svelte";
    import ResourceCard from "$lib/components/register/ResourceCard.svelte";
    import type { PageData } from "./$types";
    import Seo from "$lib/components/Seo.svelte";
    import { currentEvent } from "$lib/stores/stores";

    export let data: PageData;

    type Faq = { question: string; answer: string };

    // The Sanity FAQ documents have no category field, so questions are
    // sorted into sections by matching their text. Anything unmatched falls
    // into "The competition".
    const sections = [
        { id: "g0", title: "The competition", icon: "trophy" as const, match: null },
        {
            id: "g1",
            title: "Teams & registration",
            icon: "team" as const,
            match: /people|per team|have a team|teams can|too late|sign up|registration fee|science olympiad|grades 6|captain|mentor|consent|release form/i,
        },
        { id: "g2", title: "Prizes & divisions", icon: "medal" as const, match: /prize|mixed|division/i },
        { id: "g3", title: "Workshops", icon: "calendar" as const, match: /workshop/i },
    ];

    function group(faqs: Faq[]) {
        const buckets: Faq[][] = sections.map(() => []);
        for (const faq of faqs) {
            const i = sections.findIndex((s) => s.match?.test(faq.question));
            buckets[i === -1 ? 0 : i].push(faq);
        }
        return sections.map((s, i) => ({ ...s, faqs: buckets[i] })).filter((s) => s.faqs.length);
    }

    $: groups = group(data.faqs);

    // Open/closed state per question, so each section can expand or collapse all.
    let openState: Record<string, boolean[]> = {};
    $: for (const g of groups) {
        if (!openState[g.id] || openState[g.id].length !== g.faqs.length) {
            openState[g.id] = g.faqs.map(() => false);
        }
    }
    const allOpen = (id: string, state: Record<string, boolean[]>) => !!state[id]?.length && state[id].every(Boolean);
    function toggleAll(id: string) {
        const next = !allOpen(id, openState);
        openState[id] = openState[id].map(() => next);
    }
    $: contact = $currentEvent?.contact ?? "helixed.org@gmail.com";
    $: rules = $currentEvent?.rules;
    $: interest = $currentEvent?.registration?.interestForm;

    $: jsonLd = data.faqs.length
        ? {
              "@context": "https://schema.org",
              "@type": "FAQPage",
              mainEntity: data.faqs.map((f) => ({
                  "@type": "Question",
                  name: f.question,
                  acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
          }
        : undefined;
</script>

<Seo
    title="BioBrawl FAQ: Format, Fee, Prizes and Teams | HelixEd"
    description="Answers about BioBrawl 2027: fully online, teams of 3-5, $10 refundable deposit, prizes, topics, the presentation round, AI rules and finding teammates."
    path="/faq"
    {jsonLd}
/>

<div class="page">
    <section class="hero">
        <div class="art" aria-hidden="true">
            <div class="glow"></div>
            <TiltLogo class="stag" src="/images/biobrawl-stag.webp" width={480} height={488} />
        </div>
        <div class="hero-inner">
            <div class="hero-copy">
                <h1>Frequently Asked Questions</h1>
            </div>
        </div>
    </section>

    <section class="body">
        <div class="layout">
            <div class="main">
                {#if data.unavailable}
                    <p class="notice">Some FAQs are temporarily unavailable. Contact <a href="mailto:{contact}">{contact}</a> with questions.</p>
                {/if}
                {#each groups as g}
                    <div id={g.id} class="group">
                        <div class="group-head">
                            <div class="tile"><Icon name={g.icon} /></div>
                            <h2>{g.title}</h2>
                            <button type="button" class="ghost toggle" on:click={() => toggleAll(g.id)}>
                                {allOpen(g.id, openState) ? "Collapse all" : "Expand all"}
                            </button>
                        </div>
                        <div class="list">
                            {#each g.faqs as faq, i}
                                <FaqCard question={faq.question} answer={faq.answer} bind:open={openState[g.id][i]} />
                            {/each}
                        </div>
                    </div>
                {/each}
            </div>

            <aside class="side">
                {#if rules}
                    <ResourceCard icon="doc" title="Full rules" text="Read about schedule, fees, prizes and rules" href={rules} cta="Information Document" wide />
                {/if}
                {#if interest}
                    <ResourceCard icon="adduser" title="No team yet?" text="We'll match you with teammates." href={interest} cta="Interest form" />
                {/if}
            </aside>
        </div>
    </section>
</div>

<style lang="scss">
    .page {
        min-height: 100vh;
        font-family: Montserrat, sans-serif;
        color: $dk-body;
        background: $dk-page-bg;
    }

    .hero {
        position: relative;
        overflow: hidden;
        padding: 96px 6%;
        background: $dk-hero-bg;

        @media (max-width: $mobile-width) {
            padding: 56px 20px;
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
            display: none;
        }
    }

    .glow {
        position: absolute;
        width: 110%;
        height: 120%;
        background: radial-gradient(circle at 50% 50%, rgba(0, 224, 0, 0.26) 0%, rgba(0, 255, 65, 0.1) 32%, transparent 70%);
        filter: blur(45px);
    }

    .art :global(.stag) {
        position: relative;
        width: 170px;
        height: auto;
        opacity: 0.9;
        filter: drop-shadow(0 0 24px rgba(0, 224, 0, 0.35));
    }

    .hero-inner {
        position: relative;
        z-index: 2;
        // Spans the hero, so let hovers fall through to the stag behind it.
        pointer-events: none;
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .hero-copy {
        pointer-events: auto;
        max-width: 760px;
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

    .toggle {
        margin-left: auto;
        font: inherit;
        font-size: 14px;
        font-weight: 600;
        color: $dk-accent;
        background: transparent;
        border: 1.5px solid rgba(60, 255, 90, 0.5);
        border-radius: $dk-radius-pill;
        padding: 10px 18px;
        min-height: 44px;
        cursor: pointer;
        white-space: nowrap;
        transition: background 0.2s ease;

        &:hover,
        &:focus-visible {
            background: rgba(60, 255, 90, 0.12);
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }
    }

    .body {
        padding: 64px 6% 96px;

        @media (max-width: $mobile-width) {
            padding: 40px 20px 64px;
        }
    }

    .layout {
        max-width: var(--content-max);
        margin: 0 auto;
        display: flex;
        flex-wrap: wrap;
        gap: 40px;
        align-items: flex-start;
    }

    .main {
        flex: 1 1 560px;
        min-width: 0;
    }

    .group {
        margin-bottom: 44px;
        scroll-margin-top: 96px;
    }

    .group-head {
        display: flex;
        align-items: center;
        gap: 14px;
        margin-bottom: 18px;

        h2 {
            margin: 0;
            font-size: 26px;
            font-weight: 700;
            color: $dk-text;

            @media (max-width: $mobile-width) {
                font-size: 22px;
            }
        }
    }

    .tile {
        width: 48px;
        height: 48px;
        border-radius: 16px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

    }

    .list {
        display: flex;
        flex-direction: column;
        gap: 12px;
    }

    .notice {
        margin: 0 0 32px;
        color: $dk-muted;

        a {
            color: $dk-accent;
            text-decoration: underline;
        }
    }

    .side {
        flex: 0 1 400px;
        min-width: 0;
        margin-top: 66px;
        position: sticky;
        top: 88px;
        display: flex;
        flex-direction: column;
        gap: 12px;

        @media (max-width: 1000px) {
            flex-basis: 100%;
            margin-top: 0;
            position: static;
        }
    }
</style>

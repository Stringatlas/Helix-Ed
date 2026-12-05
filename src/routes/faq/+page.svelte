<script lang="ts">
    import FaqCard from "$lib/components/FaqCard.svelte";
    import Icon from "$lib/components/faq/Icon.svelte";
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
            match: /people|per team|have a team|teams can|too late|sign up|registration fee/i,
        },
        { id: "g2", title: "Prizes & divisions", icon: "trophy" as const, match: /prize|mixed|division/i },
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
            <img class="stag" src="/images/biobrawl-stag.webp" alt="" width="480" height="488" />
        </div>
        <div class="hero-inner">
            <div class="hero-copy">
                <p class="eyebrow">Competition FAQ</p>
                <h1>Frequently asked questions</h1>
                <p class="lede">Everything about BioBrawl 2027: the two rounds, teams, the deposit and prizes. Can't find your answer? Email us.</p>
                {#if groups.length}
                    <nav class="chips" aria-label="FAQ sections">
                        {#each groups as g}
                            <a class="chip" href="#{g.id}">{g.title}</a>
                        {/each}
                    </nav>
                {/if}
            </div>
        </div>
    </section>

    <section class="body">
        <div class="layout">
            <div class="main">
                {#if data.unavailable}
                    <p class="notice">FAQs are temporarily unavailable. Contact <a href="mailto:{contact}">{contact}</a> with questions.</p>
                {/if}
                {#each groups as g, gi}
                    <div id={g.id} class="group">
                        <div class="group-head">
                            <div class="tile"><Icon name={g.icon} /></div>
                            <h2>{g.title}</h2>
                        </div>
                        <div class="list">
                            {#each g.faqs as faq, i}
                                <FaqCard question={faq.question} answer={faq.answer} open={gi === 0 && i === 0} />
                            {/each}
                        </div>
                    </div>
                {/each}
            </div>

            <aside class="side">
                <div class="card">
                    <div class="tile big"><Icon name="help" size={26} /></div>
                    <h3>Still have a question?</h3>
                    <p>We usually reply within a day or two.</p>
                    <a class="cta" href="mailto:{contact}">Email us <span class="arrow">→</span></a>
                </div>
                {#if rules}
                    <div class="card">
                        <div class="tile big"><Icon name="doc" size={26} /></div>
                        <h3>Full rules</h3>
                        <p>Schedule, fees, prizes and rules are in the Information Document.</p>
                        <a class="ghost" href={rules}>Read the Information Document ↗</a>
                    </div>
                {/if}
                {#if interest}
                    <div class="card dashed">
                        <div class="tile big"><Icon name="adduser" size={26} /></div>
                        <h3>No team yet?</h3>
                        <p>Fill out the interest form and we will match you with teammates.</p>
                        <a class="ghost" href={interest}>Interest form ↗</a>
                    </div>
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
        padding: 56px 6% 64px;
        background: $dk-hero-bg;

        @media (max-width: $mobile-width) {
            padding: 40px 20px 44px;
        }
    }

    .art {
        position: absolute;
        top: 0;
        right: 0;
        bottom: 0;
        width: 42%;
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

    .stag {
        position: relative;
        width: 240px;
        height: auto;
        opacity: 0.9;
        filter: drop-shadow(0 0 24px rgba(0, 224, 0, 0.35));
    }

    .hero-inner {
        position: relative;
        z-index: 2;
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .hero-copy {
        max-width: 760px;
    }

    .eyebrow {
        @include dk-eyebrow;
    }

    h1 {
        margin: 0 0 18px;
        font-size: 48px;
        line-height: 1.15;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 32px;
        }
    }

    .lede {
        margin: 0;
        font-size: 19px;
        line-height: 1.6;
        color: $dk-muted;

        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
    }

    .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        margin-top: 28px;
    }

    .ghost,
    .chip {
        display: inline-flex;
        align-items: center;
        gap: 10px;
        color: $dk-text;
        font-weight: 600;
        text-decoration: none;
        border-radius: $dk-radius-pill;
        border: 1.5px solid rgba(60, 255, 90, 0.6);
        background: rgba(60, 255, 90, 0.04);
        transition: background 0.2s ease;

        &:hover,
        &:focus-visible {
            color: $dk-text;
            text-decoration: none;
            background: rgba(60, 255, 90, 0.12);
        }

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }
    }

    .chip {
        padding: 10px 20px;
        font-size: 15px;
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
        flex: 1 1 640px;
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

        &.big {
            width: 52px;
            height: 52px;
        }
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
        flex: 0 1 340px;
        min-width: 0;
        margin-top: 66px;
        position: sticky;
        top: 96px;
        display: flex;
        flex-direction: column;
        gap: 16px;

        @media (max-width: 1000px) {
            flex-basis: 100%;
            margin-top: 0;
            position: static;
        }
    }

    .card {
        @include dk-card;
        padding: 28px;

        &.dashed {
            border-style: dashed;
        }

        h3 {
            margin: 18px 0 8px;
            font-size: 22px;
            font-weight: 700;
            color: $dk-text;
        }

        p {
            margin: 0 0 18px;
            font-size: 15px;
            line-height: 1.6;
            color: $dk-muted;
        }

        .ghost {
            font-size: 15px;
            padding: 11px 20px;
        }
    }

    .cta {
        @include dk-cta;
        font-size: 16px;
        padding: 13px 24px;
        gap: 12px;

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }
    }
</style>

<script lang="ts">
    import TiltLogo from "$lib/components/TiltLogo.svelte";
    import { currentEvent } from "$lib/stores/stores";
    import Seo from "$lib/components/Seo.svelte";
    import StickyStack from "$lib/components/StickyStack.svelte";
    import CompactCountdown from "$lib/components/register/CompactCountdown.svelte";
    import ResourceCard from "$lib/components/register/ResourceCard.svelte";
    import { newTabAttrs } from "$lib/util";
    import Icon from "$lib/components/faq/Icon.svelte";
    import { registrationOpen, parseDeadline } from "$lib/registration";
    import HowItWorks from "$lib/components/home/HowItWorks.svelte";
    import WhatIsBioBrawl from "$lib/components/home/WhatIsBioBrawl.svelte";
    import type { PageData } from "./$types";

    export let data: PageData;

    // Fallback used when the event has no guestSpeakers field.
    const FALLBACK_GUEST_SPEAKERS = {
        status: "TBA",
        intro: "Speakers will be announced soon. Talks will cover:",
        topics: [
            { icon: "flask", title: "Research", blurb: "What doing real science looks like" },
            { icon: "college", title: "College", blurb: "Studying biology after high school" },
            { icon: "briefcase", title: "Business & industry", blurb: "Careers in biotech, health and beyond" },
        ] as { icon: "flask" | "college" | "briefcase"; title: string; blurb: string }[],
    };

    const FALLBACK_PRIZE_TOTAL = "Over $2,500";

    $: ev = $currentEvent;
    $: reg = ev?.registration;
    $: gs = ev?.guestSpeakers;
    $: guests = {
        status: gs?.status ?? FALLBACK_GUEST_SPEAKERS.status,
        intro: gs?.intro ?? FALLBACK_GUEST_SPEAKERS.intro,
        topics: (gs?.topics?.length
            ? gs.topics.map((t) => ({
                  icon: (t.icon ?? "flask") as "flask" | "college" | "briefcase",
                  title: t.title ?? "",
                  blurb: t.blurb ?? "",
              }))
            : FALLBACK_GUEST_SPEAKERS.topics),
    };
    $: prizeTotal = ev?.prizeTotal || FALLBACK_PRIZE_TOTAL;
    $: eventName = ev?.name ?? "BioBrawl 2027";
    $: deadline = parseDeadline(reg?.closesAt) !== null ? reg?.closesAt : undefined;
    $: open = $registrationOpen;
    $: link = reg?.link || reg?.alternativeLink;
    $: fee = ev?.registrationFee ?? 10;

    // "Jan. 9, 2027 at 11:59 PM PT" -> "Jan 9, 11:59 PM PT"
    function short(s: string) {
        return s
            .replace(/,?\s*\d{4}/, "")
            .replace(/\s+at\s+/, ", ")
            .replace(/\.(?=,|\s|$)/g, "")
            .replace(/\s+to\s+(?=\d)/, "–")
            .trim();
    }

    // Split a schedule "when" such as "Sat., Jan. 16, 2027, 8:00 AM to 5:00 PM PT"
    // into the date and any time detail that follows the year.
    function splitWhen(when: string) {
        const m = when.match(/^(.*?\d{4})(?:,|\s+at)?\s*(.*)$/);
        const date = short(m ? m[1] : when);
        const rest = m ? m[2].trim() : "";
        return { date, rest };
    }

    type DateItem = { label: string; sub: string };
    type DateGroup = { date: string; key: boolean; items: DateItem[] };

    // Consecutive schedule entries on the same date share one timeline stop.
    $: dates = (ev?.schedule ?? [])
        .filter((i) => i?.label?.trim() && i?.when?.trim())
        .reduce<DateGroup[]>((acc, i) => {
            const { date, rest } = splitWhen(i.when!);
            const note = i.note?.trim() ?? "";
            const sub = [note ? note[0].toUpperCase() + note.slice(1) : "", rest].filter(Boolean).join(" · ");
            const key = !/optional|sign-up/i.test(note);
            const last = acc[acc.length - 1];
            if (last && last.date === date) {
                last.items.push({ label: i.label!.trim(), sub });
                last.key = last.key || key;
            } else {
                acc.push({ date, key, items: [{ label: i.label!.trim(), sub }] });
            }
            return acc;
        }, []);

    type Detail = { icon: "calendar" | "receipt" | "team" | "grad" | "video" | "trophy"; label: string; value: string };
    let details: Detail[] = [];
    $: details = [
        reg?.closes ? { icon: "calendar", label: "Deadline", value: short(reg.closes) } : null,
        { icon: "receipt", label: "Cost", value: `$${fee} per team` },
        ev?.teamSize ? { icon: "team", label: "Team size", value: `${ev.teamSize.replace("-", "–")} students` } : null,
        ev?.grades ? { icon: "grad", label: "Grades", value: ev.grades.replace("-", "–") } : null,
        ev?.location ? { icon: "video", label: "Location", value: ev.location } : null,
        { icon: "trophy", label: "Prizes", value: prizeTotal },
    ].filter((d): d is Detail => d !== null);
</script>

<Seo
    title="BioBrawl: Online Biology Competition for Middle & High School Teams"
    description="Online biology competition for grades 6–12. Teams of 3–5 play a buzzer round and pitch a biotech investment case. Over $2,500 in prizes. Register by Jan 9, 2027."
    path="/"
/>

<div class="page">
    <!-- The hero holds still while the registration details slide over it. -->
    <StickyStack>
    <section class="hero" slot="under">
        <div class="art" aria-hidden="true">
            <div class="glow"></div>
            <TiltLogo class="stag" src="/images/biobrawl-stag.webp" width={480} height={488} />
        </div>
        <div class="hero-inner">
            <div class="hero-copy">
                <h1>Know the biology. <span class="hl">Make the call.</span></h1>
                <p class="lede">
                    A buzzer round, plus a <strong>biotech investment case</strong>.
                </p>

                {#if link && open}
                    <div class="cta-row">
                        <a class="cta pulse" href={link} {...newTabAttrs(link)} aria-label="Register your team for {eventName}">
                            <Icon name="adduser" size={26} stroke={18} />
                            Register your team <span class="arrow">→</span>
                        </a>
                    </div>
                {/if}
                {#if open && deadline}
                    <div class="count"><CompactCountdown {deadline} /></div>
                {:else if ev && !open}
                    <p class="closed">Registration for {eventName} is closed.</p>
                {/if}
            </div>
        </div>
    </section>

    <svelte:fragment slot="over">
    {#if ev}
        <HowItWorks
            title="Buzzer round meets biotech investment case"
            intro="No other competition for middle and high schoolers has both."
        />

        <section class="cards">
            <div class="two">
                <div class="stack">
                    <div class="panel details">
                        <h2>Registration details</h2>
                        <ul class="grid">
                            {#each details as d}
                                <li>
                                    <div class="tile"><Icon name={d.icon} /></div>
                                    <div>
                                        <p class="k">{d.label}</p>
                                        <p class="v">{d.value}</p>
                                    </div>
                                </li>
                            {/each}
                        </ul>
                        <div class="notes">
                            <p>The ${fee} is refunded when your team finishes both rounds.</p>
                        </div>
                    </div>

                    <div class="panel speakers">
                        <div class="sp-head">
                            <div class="tile"><Icon name="mic" /></div>
                            <h2>Guest speakers</h2>
                            <span class="badge">{guests.status}</span>
                        </div>
                        <p class="sp-intro">{guests.intro}</p>
                        <ul class="topics" aria-label="Speaker topics">
                            {#each guests.topics as t}
                                <li>
                                    <div class="tile sm"><Icon name={t.icon} size={18} /></div>
                                    <div>
                                        <p class="tt">{t.title}</p>
                                        <p class="tb">{t.blurb}</p>
                                    </div>
                                </li>
                            {/each}
                        </ul>
                    </div>
                </div>

                {#if dates.length}
                    <div class="panel">
                        <h2>Key dates</h2>
                        <ol class="timeline">
                            {#each dates as g, i}
                                <li class:last={i === dates.length - 1}>
                                    <div class="rail">
                                        <span class="dot" class:key={g.key}></span>
                                        {#if i < dates.length - 1}<span class="line"></span>{/if}
                                    </div>
                                    <div class="txt">
                                        <p class="d">{g.date}</p>
                                        {#each g.items as it}
                                            <p class="t">{it.label}</p>
                                            {#if it.sub}<p class="s">{it.sub}</p>{/if}
                                        {/each}
                                    </div>
                                </li>
                            {/each}
                        </ol>
                        {#if ev?.year === 2027}
                            <a class="agenda" href="/about#workshops">View the workshop agenda →</a>
                        {/if}
                    </div>
                {/if}
            </div>
        </section>

        <WhatIsBioBrawl resultYears={data.resultYears} />

        <section class="before">
            <div class="before-inner">
                <h2>Before you compete</h2>
                <div class="bx-grid">
                    {#if ev.rules}
                        <ResourceCard icon="doc" title="Full rules" text="Read about schedule, fees, prizes and rules" href={ev.rules} cta="Information Document" />
                    {/if}
                    <ResourceCard icon="book" title="Questions? Read FAQs" text="Team rules, AI rules, prizes, etc." href="/faq" cta="Competition FAQ" />
                    {#if reg?.interestForm}
                        <div class="bx-team">
                            <ResourceCard
                                icon="adduser"
                                title="No team yet?"
                                text="Fill out the interest form and we will match you with teammates. Open to all students!"
                                href={reg.interestForm}
                                cta="Interest form"
                            />
                        </div>
                    {/if}
                </div>
            </div>
        </section>
    {/if}
    </svelte:fragment>
    </StickyStack>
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
        padding: 100px 6% 108px;
        background: $dk-hero-bg;

        @media (max-width: $mobile-width) {
            display: flex;
            flex-direction: column;
            padding: 40px 20px 48px;
        }
    }

    // Beside the text on wide screens, under the countdown on phones.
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
            position: relative;
            order: 1;
            width: 100%;
            margin-top: 32px;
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
        width: 300px;
        height: auto;
        opacity: 0.9;
        filter: drop-shadow(0 0 24px rgba(0, 224, 0, 0.35));

        @media (max-width: $mobile-width) {
            width: 220px;
        }
    }

    @media (prefers-reduced-motion: no-preference) {
        .glow {
            animation: glow 7s ease-in-out infinite;
        }
        .art :global(.stag) {
            animation: stagFloat 6s ease-in-out infinite;
        }
        .pulse {
            animation: pulse 2.4s ease-in-out infinite;
        }
    }

    @keyframes glow {
        0%, 100% { opacity: 0.75; transform: scale(1); }
        50% { opacity: 1; transform: scale(1.08); }
    }

    @keyframes stagFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
    }

    @keyframes pulse {
        0%, 100% { box-shadow: 0 0 0 0 rgba(60, 255, 90, 0.55), 0 6px 22px rgba(0, 224, 0, 0.45); }
        50% { box-shadow: 0 0 0 14px rgba(60, 255, 90, 0), 0 6px 30px rgba(0, 224, 0, 0.65); }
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
        margin: 0 0 18px;
        font-size: 48px;
        line-height: 1.15;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 32px;
        }
    }

    .hl {
        display: block;
        color: $dk-accent;
    }

    .lede {
        margin: 0;
        max-width: 620px;
        font-size: 19px;
        line-height: 1.55;
        color: $dk-body;

        strong {
            color: $dk-accent;
        }

        @media (max-width: $mobile-width) {
            font-size: 17px;
        }
    }

    .cta-row {
        margin-top: 32px;
    }

    .cta {
        @include dk-cta(large);
        gap: 12px;

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }

        @media (max-width: $mobile-width) {
            font-size: 19px;
            padding: 16px 30px;
        }
    }

    .count {
        margin-top: 22px;
    }

    .closed {
        margin: 24px 0 0;
        font-size: 16px;
        color: $dk-muted;
    }

    .cards {
        padding: 72px 6%;

        @media (max-width: $mobile-width) {
            padding: 40px 20px;
        }
    }

    .two {
        max-width: var(--content-max);
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(480px, 100%), 1fr));
        gap: 24px;
        align-items: stretch;
    }

    .panel {
        @include dk-card;
        padding: 40px;

        @media (max-width: $mobile-width) {
            padding: 26px 20px;
        }

        h2 {
            margin: 0 0 28px;
            font-size: 28px;
            font-weight: 700;
            color: $dk-text;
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

    .grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px 20px;

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }

        li {
            display: flex;
            gap: 14px;
            align-items: center;
        }

        p {
            margin: 0;
        }

        .k {
            margin-bottom: 2px;
            font-size: 13px;
            font-weight: 600;
            color: #7fb08b;
            text-transform: uppercase;
            letter-spacing: 0.06em;
        }

        .v {
            font-size: 17px;
            font-weight: 700;
            color: $dk-text;
        }
    }

    .notes {
        margin-top: 28px;
        padding-top: 22px;
        border-top: 1px solid rgba(0, 224, 0, 0.18);
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 15px;
        line-height: 1.6;
        color: $dk-muted;

        p {
            margin: 0;
        }
    }

    .agenda {
        display: inline-block;
        margin-top: 20px;
        color: $dk-accent;
        font-weight: 600;
    }

    .timeline {
        list-style: none;
        margin: 0;
        padding: 0;

        li {
            display: flex;
            gap: 22px;
            padding-bottom: 26px;

            &.last {
                padding-bottom: 0;
            }
        }

        .rail {
            position: relative;
            flex: 0 0 18px;
            display: flex;
            justify-content: center;
        }

        .dot {
            position: relative;
            z-index: 1;
            width: 16px;
            height: 16px;
            margin-top: 5px;
            border-radius: 50%;
            background: $dk-forest-deep;
            border: 2px solid rgba(60, 255, 90, 0.6);

            &.key {
                background: $dk-accent;
                border-color: $dk-green-border;
            }
        }

        .line {
            position: absolute;
            top: 24px;
            bottom: -4px;
            width: 2px;
            background: rgba(60, 255, 90, 0.25);
        }

        .txt {
            flex: 1;
            min-width: 0;
        }

        p {
            margin: 0;
        }

        .d {
            margin-bottom: 4px;
            font-size: 15px;
            font-weight: 700;
            color: $dk-accent;
        }

        .t {
            margin-bottom: 2px;
            font-size: 18px;
            font-weight: 600;
            color: $dk-text;
        }

        .s {
            font-size: 15px;
            color: $dk-muted;
        }

        .s + .t,
        .t + .t {
            margin-top: 18px;
        }
    }

    .details {
        padding-bottom: 30px;

        h2 {
            margin-bottom: 22px;
        }

        .grid {
            gap: 16px 20px;
        }

        .notes {
            margin-top: 20px;
            padding-top: 0;
            border-top: 0;
        }
    }

    .stack {
        display: flex;
        flex-direction: column;
        gap: 24px;
    }

    .speakers {
        flex: 1;
        display: flex;
        flex-direction: column;
        padding-top: 32px;
        padding-bottom: 32px;

        .sp-head {
            display: flex;
            align-items: center;
            gap: 14px;
            margin-bottom: 12px;

            h2 {
                margin: 0;
                flex: 1;
            }
        }
    }

    .badge {
        flex-shrink: 0;
        padding: 6px 14px;
        border-radius: $dk-radius-pill;
        border: 1px solid rgba(60, 255, 90, 0.5);
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 0.06em;
        color: $dk-accent;
    }

    .sp-intro {
        margin: 0 0 12px;
        font-size: 16px;
        line-height: 1.5;
        color: $dk-muted;
    }

    .topics {
        list-style: none;
        margin: 0;
        padding: 0;
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 8px;

        li {
            display: flex;
            align-items: center;
            gap: 14px;
            padding: 8px 14px;
            border-radius: 14px;
            background: rgba(0, 224, 0, 0.05);
            border: 1px solid rgba(0, 224, 0, 0.2);
        }

        p {
            margin: 0;
        }

        .tt {
            font-size: 16px;
            font-weight: 700;
            color: $dk-text;
        }

        .tb {
            font-size: 14px;
            line-height: 1.4;
            color: $dk-muted;
        }

        .tile.sm {
            width: 36px;
            height: 36px;
            border-radius: 12px;
        }
    }

    .before {
        padding: 64px 6% 72px;
        background: $dk-band;
        border-top: 1px solid $dk-band-border;
        border-bottom: 1px solid $dk-band-border;

        @media (max-width: $mobile-width) {
            padding: 48px 20px;
        }

        h2 {
            margin: 0 0 28px;
            font-size: 32px;
            font-weight: 700;
            color: $dk-text;
            text-align: center;

            @media (max-width: $mobile-width) {
                font-size: 26px;
            }
        }
    }

    .before-inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .bx-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
        align-items: stretch;

        > :global(*) {
            min-width: 0;
        }

        .bx-team > :global(.card) {
            height: 100%;
            box-sizing: border-box;
        }

        @media (max-width: 900px) {
            grid-template-columns: minmax(0, 1fr);
        }
    }
</style>

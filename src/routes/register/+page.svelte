<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import Seo from "$lib/components/Seo.svelte";
    import Countdown from "$lib/components/home/Countdown.svelte";
    import Icon from "$lib/components/faq/Icon.svelte";
    import { registrationOpen, parseDeadline } from "$lib/registration";

    $: ev = $currentEvent;
    $: reg = ev?.registration;
    $: eventName = ev?.name ?? "BioBrawl 2027";
    $: deadline = parseDeadline(reg?.closesAt) !== null ? reg?.closesAt : undefined;
    $: open = $registrationOpen;
    $: link = reg?.link || reg?.alternativeLink;
    $: contact = ev?.contact ?? "helixed.org@gmail.com";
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

    $: dates = (ev?.schedule ?? [])
        .filter((i) => i?.label?.trim() && i?.when?.trim())
        .map((i) => {
            const { date, rest } = splitWhen(i.when!);
            const note = i.note?.trim() ?? "";
            const sub = [note ? note[0].toUpperCase() + note.slice(1) : "", rest].filter(Boolean).join(" · ");
            return { date, label: i.label!.trim(), sub, key: !/optional|sign-up/i.test(note) };
        });

    type Detail = { icon: "calendar" | "receipt" | "team" | "grad" | "video" | "trophy"; label: string; value: string };
    let details: Detail[] = [];
    $: details = [
        reg?.closes ? { icon: "calendar", label: "Deadline", value: short(reg.closes) } : null,
        { icon: "receipt", label: "Cost", value: `$${fee} per team, refunded` },
        ev?.teamSize ? { icon: "team", label: "Team size", value: `${ev.teamSize.replace("-", "–")} students` } : null,
        ev?.grades ? { icon: "grad", label: "Grades", value: ev.grades.replace("-", "–") } : null,
        ev?.location ? { icon: "video", label: "Location", value: ev.location } : null,
        { icon: "trophy", label: "Prizes", value: "Over $2,500" },
    ].filter((d): d is Detail => d !== null);
</script>

<Seo
    title="Register for BioBrawl 2027 | Online Biology Competition"
    description="Register your team by Jan 9, 2027, 11:59 PM PT. $10 per team, refunded when you finish both rounds. No team yet? We'll match you with teammates."
    path="/register"
/>

<div class="page">
    <section class="hero">
        <div class="art" aria-hidden="true">
            <div class="glow"></div>
            <img class="stag" src="/images/biobrawl-stag.webp" alt="" width="480" height="488" />
        </div>
        <div class="hero-inner">
            <div class="hero-copy">
                <p class="eyebrow">Registration</p>
                <h1>{ev ? `Register for ${eventName}` : "Registration"}</h1>
                <p class="lede">An online team biology competition for grades 6 to 12.</p>

                {#if link && open}
                    <div class="cta-row">
                        <a class="cta pulse" href={link} aria-label="Register your team for {eventName}">
                            <Icon name="adduser" size={26} stroke={18} />
                            Register your team <span class="arrow">→</span>
                        </a>
                    </div>
                {/if}
                {#if reg?.interestForm}
                    <p class="interest"><a href={reg.interestForm}>No team yet? We'll match you with teammates</a></p>
                {/if}
                {#if open && deadline}
                    <div class="count">
                        <p>Registration closes in</p>
                        <Countdown {deadline} />
                    </div>
                {:else if ev && !open}
                    <p class="closed">Registration for {eventName} is closed.</p>
                {/if}
            </div>
        </div>
    </section>

    {#if ev}
        <section class="cards">
            <div class="two">
                <div class="panel">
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
                        {#if ev.rules}
                            <p><strong>Full rules:</strong> <a href={ev.rules}>Information Document ↗</a></p>
                        {/if}
                        <p><strong>Questions:</strong> <a href="mailto:{contact}">{contact}</a></p>
                    </div>
                </div>

                {#if dates.length}
                    <div class="panel">
                        <h2>Key dates</h2>
                        <ol class="timeline">
                            {#each dates as d, i}
                                <li class:last={i === dates.length - 1}>
                                    <div class="rail">
                                        <span class="dot" class:key={d.key}></span>
                                        {#if i < dates.length - 1}<span class="line"></span>{/if}
                                    </div>
                                    <div class="txt">
                                        <p class="d">{d.date}</p>
                                        <p class="t">{d.label}</p>
                                        {#if d.sub}<p class="s">{d.sub}</p>{/if}
                                    </div>
                                </li>
                            {/each}
                        </ol>
                    </div>
                {/if}
            </div>
        </section>

        <section class="bottom">
            <div class="two">
                {#if reg?.interestForm}
                    <div class="mini">
                        <div class="tile lg"><Icon name="adduser" size={28} /></div>
                        <div>
                            <h3>No team yet?</h3>
                            <p>Fill out the interest form and we will match you with teammates. Open to students from any school.</p>
                            <a href={reg.interestForm}>Interest form ↗</a>
                        </div>
                    </div>
                {/if}
                <div class="mini">
                    <div class="tile lg"><Icon name="help" size={28} /></div>
                    <div>
                        <h3>Questions first?</h3>
                        <p>Team size, AI rules, divisions and prizes are covered in the FAQ.</p>
                        <a href="/faq">Read the FAQ →</a>
                    </div>
                </div>
            </div>
        </section>
    {/if}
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
        padding: 64px 6% 72px;
        background: $dk-hero-bg;

        @media (max-width: $mobile-width) {
            padding: 40px 20px 48px;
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

    @media (prefers-reduced-motion: no-preference) {
        .glow {
            animation: glow 7s ease-in-out infinite;
        }
        .stag {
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

    .interest {
        margin: 18px 0 0;

        a {
            font-size: 16px;
            font-weight: 600;
            color: $dk-accent;
            text-decoration: underline;
            text-underline-offset: 4px;
        }
    }

    .count {
        margin-top: 30px;

        p {
            margin: 0 0 12px;
            font-size: 15px;
            color: $dk-muted;
        }
    }

    .closed {
        margin: 24px 0 0;
        font-size: 16px;
        color: $dk-muted;
    }

    .cards {
        padding: 72px 6% 24px;

        @media (max-width: $mobile-width) {
            padding: 40px 20px 16px;
        }
    }

    .bottom {
        padding: 24px 6% 96px;

        @media (max-width: $mobile-width) {
            padding: 16px 20px 64px;
        }
    }

    .two {
        max-width: var(--content-max);
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(480px, 100%), 1fr));
        gap: 24px;
        align-items: start;
    }

    .bottom .two {
        grid-template-columns: repeat(auto-fit, minmax(min(380px, 100%), 1fr));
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

        &.lg {
            width: 56px;
            height: 56px;
        }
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

        strong {
            color: $dk-text;
        }

        a {
            color: $dk-accent;
            text-decoration: underline;
            overflow-wrap: anywhere;
        }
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
    }

    .mini {
        @include dk-card;
        @include dk-lift;
        padding: 32px;
        display: flex;
        gap: 20px;
        align-items: flex-start;

        @media (max-width: $mobile-width) {
            padding: 24px 20px;
        }

        h3 {
            margin: 0 0 8px;
            font-size: 22px;
            font-weight: 700;
            color: $dk-text;
        }

        p {
            margin: 0 0 16px;
            font-size: 16px;
            line-height: 1.6;
            color: $dk-muted;
        }

        a {
            font-weight: 600;
            color: $dk-accent;
        }
    }
</style>

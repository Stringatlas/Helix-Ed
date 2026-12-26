<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import BuzzerRound from "$lib/components/icons/BuzzerRound.svelte";
    import BusinessSide from "$lib/components/icons/BusinessSide.svelte";
    import BuzzerButton from "$lib/components/BuzzerButton.svelte";
    import CandleChart from "$lib/components/CandleChart.svelte";

    export let title = "How it works";
    /** Optional line under the title. */
    export let intro = "";

    // The chart moves faster while its card is under the cursor.
    let lively = false;

    /** Keeps "Jan 22–24" on one line. */
    const together = (s: string) => s.replace(/ /g, "\u00a0");
    const noYear = (s: string) =>
        s.replace(/,?\s*20\d\d/g, "").replace(/\./g, "").replace(/\s+to\s+/g, "–").trim();

    $: items = ($currentEvent?.schedule ?? []).filter((i) => i?.label?.trim() && i?.when?.trim());
    // `list` is passed explicitly so each `$:` below depends on `items`;
    // closing over it would let Svelte run them before `items` is set.
    type Item = (typeof items)[number];
    const find = (list: Item[], re: RegExp) => list.find((i) => re.test(i.label ?? ""));

    // "Buzzer round", not "buzzer": the workshop days are "Buzzer Days" and come first.
    $: buzzer = find(items, /buzzer round/i);
    $: caseOut = find(items, /case.*releas|releas.*case/i);
    $: pitch = find(items, /presentation(?!.*releas)|pitch/i);

    // "January 16, 2027" -> "Saturday, Jan 16" (UTC so the weekday never shifts)
    function dayChip(date: string | undefined): string | undefined {
        const t = date ? new Date(`${date.replace(/^[A-Za-z]+day,\s*/, "")} UTC`) : null;
        if (!t || Number.isNaN(t.getTime())) return undefined;
        return new Intl.DateTimeFormat("en-US", { timeZone: "UTC", weekday: "long", month: "short", day: "numeric" }).format(t);
    }
    $: buzzerChip = dayChip($currentEvent?.date) ?? (buzzer?.when ? noYear(buzzer.when) : "Saturday, Jan 16");
    $: caseChip = pitch?.when
        ? caseOut?.when
            ? `Case out ${together(noYear(caseOut.when))}, pitch ${together(noYear(pitch.when))}`
            : `Pitch ${together(noYear(pitch.when))}`
        : "Case out Jan\u00a09, pitch Jan\u00a022–24";

</script>

<section id="how" class="how">
    <h2>{title}</h2>
    {#if intro}<p class="intro">{intro}</p>{/if}
    <div class="grid">
        <article class="card">
            <div class="picture"><BuzzerButton /></div>
            <div class="head">
                <div class="tile"><BuzzerRound size={38} /></div>
                <div>
                    <p class="chip">{buzzerChip}</p>
                    <h3>Buzzer round</h3>
                </div>
            </div>
            <p class="body"><strong class="hi">Science Bowl-style</strong> toss-ups and bonuses across the <strong>life sciences</strong>.</p>
            <p class="note">Try a practice match at either optional <strong>workshop day</strong>.</p>
            <a class="more" href="/practice">Try practice questions</a>
        </article>
        <article class="card" on:pointerenter={() => (lively = true)} on:pointerleave={() => (lively = false)}>
            <div class="picture"><CandleChart {lively} /></div>
            <div class="head">
                <div class="tile"><BusinessSide size={38} /></div>
                <div>
                    <p class="chip">{caseChip}</p>
                    <h3>Biotech investment case</h3>
                </div>
            </div>
            <ul class="steps">
                <li><span class="ck"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"><polyline points="40 144 96 200 224 72" /></svg></span><span>Get a <strong>real biotech case</strong> and data</span></li>
                <li><span class="ck"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"><polyline points="40 144 96 200 224 72" /></svg></span><span>Build an <strong class="hi">investment recommendation</strong></span></li>
                <li><span class="ck"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 256 256" fill="none" stroke="currentColor" stroke-width="28" stroke-linecap="round" stroke-linejoin="round"><polyline points="40 144 96 200 224 72" /></svg></span><span><strong>Pitch</strong> it to a client, then <strong>defend it</strong> in Q&amp;A</span></li>
            </ul>
            <p class="note">
                Work through a practice case at the optional <strong>Business and Buzzer Day</strong> workshop.
            </p>
            <a class="more" href="/biology-case-competition">See how the case works</a>
        </article>
    </div>
</section>

<style lang="scss">
    .how {
        @include dk-section($band: true);
    }

    h2 {
        @include dk-section-title(center);

        & {
            margin-bottom: 16px;
        }

        // The About page has no intro line under the heading.
        &:has(+ .grid) {
            margin-bottom: 36px;
        }
    }

    .intro {
        max-width: 640px;
        margin: 0 auto 36px;
        font-size: 19px;
        line-height: 1.55;
        text-align: center;
        color: $dk-body;

        @media (max-width: $mobile-width) {
            font-size: 17px;
            margin-bottom: 28px;
        }
    }

    .grid {
        max-width: var(--content-max);
        margin: 0 auto;
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 32px;

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
            gap: 20px;
        }
    }

    .card {
        @include dk-card;
        box-shadow: 0 8px 24px rgba(1, 14, 5, 0.35);
        overflow: hidden;
        padding: 0 40px 40px;

        @media (max-width: $mobile-width) {
            padding: 0 24px 24px;
        }
    }

    .picture {
        position: relative;
        height: 210px;
        margin: 0 -40px 28px;
        overflow: hidden;
        background: $dk-forest-deep;

        @media (max-width: $mobile-width) {
            height: 200px;
            margin: 0 -24px 22px;
        }
    }

    .head {
        display: flex;
        align-items: center;
        gap: 18px;
        margin-bottom: 20px;
    }

    .tile {
        width: 72px;
        height: 72px;
        flex-shrink: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 20px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
    }

    .chip {
        margin: 0 0 6px;
        font-size: 15px;
        font-weight: 600;
        color: $dk-accent;
    }

    h3 {
        margin: 0;
        font-size: 26px;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 22px;
        }
    }

    .body {
        margin: 0 0 18px;
        font-size: 17px;
        line-height: 1.6;
        color: $dk-muted;

        strong {
            color: $dk-text;
        }
    }

    .hi {
        color: $dk-accent !important;
    }

    .steps {
        list-style: none;
        margin: 0 0 18px;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 17px;
        line-height: 1.5;
        color: $dk-muted;

        li {
            display: flex;
            gap: 12px;
            align-items: flex-start;
        }

        strong {
            color: $dk-text;
        }

        .ck {
            flex: 0 0 26px;
            height: 26px;
            margin-top: 1px;
            display: flex;
            align-items: center;
            justify-content: center;
            border-radius: 8px;
            background: rgba(60, 255, 90, 0.12);
            color: $dk-accent;
        }
    }

    .more {
        display: inline-block;
        margin-top: 14px;
        padding: 8px 0;
        font-size: 16px;
        font-weight: 600;
        color: $dk-accent;
        text-decoration: underline;
        text-underline-offset: 3px;

        &:focus-visible {
            outline: 3px solid $dk-text;
            outline-offset: 3px;
        }
    }

    .note {
        margin: 0;
        font-size: 15px;
        line-height: 1.6;
        color: $dk-body;

        strong {
            color: $dk-text;
        }
    }
</style>

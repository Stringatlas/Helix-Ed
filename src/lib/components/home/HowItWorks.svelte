<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
    import BuzzerRound from "$lib/components/icons/BuzzerRound.svelte";
    import BusinessSide from "$lib/components/icons/BusinessSide.svelte";

    const noYear = (s: string) =>
        s.replace(/,?\s*20\d\d/g, "").replace(/\./g, "").replace(/\s+to\s+/g, "–").trim();

    $: items = ($currentEvent?.schedule ?? []).filter((i) => i?.label?.trim() && i?.when?.trim());
    // `list` is passed explicitly so each `$:` below depends on `items`;
    // closing over it would let Svelte run them before `items` is set.
    type Item = (typeof items)[number];
    const find = (list: Item[], re: RegExp) => list.find((i) => re.test(i.label ?? ""));

    $: buzzer = find(items, /buzzer/i);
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
        ? `${caseOut?.when ? `Case out ${noYear(caseOut.when)} · ` : ""}Pitch ${noYear(pitch.when)}`
        : "Case out Jan 9 · Pitch Jan 22–24";

    $: teamSize = $currentEvent?.teamSize ?? "3-5";
    $: grades = $currentEvent?.grades ?? "6-12";
</script>

<section id="how" class="how">
    <h2>How it works</h2>
    <ul class="pills">
        <li><strong>Two events</strong></li>
        <li>Teams of {teamSize}</li>
        <li>Grades {grades}</li>
        <li>Fully online</li>
    </ul>
    <div class="grid">
        <article class="card" use:reveal>
            <div class="head">
                <div class="tile"><BuzzerRound size={38} /></div>
                <div>
                    <p class="chip">{buzzerChip}</p>
                    <h3>Buzzer round</h3>
                </div>
            </div>
            <p class="body"><strong class="hi">Science Bowl-style</strong> toss-ups and bonuses across the <strong>life sciences</strong>.</p>
            <p class="note">Preparation: the “How to play buzzer” workshop</p>
        </article>
        <article class="card" use:reveal={{ delay: 80 }}>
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
                <strong>AI tools:</strong> use what you like to prepare; be ready to
                <strong class="hi">explain your reasoning</strong> in Q&amp;A.
            </p>
        </article>
    </div>
</section>

<style lang="scss">
    .how {
        @include dk-section($band: true);
    }

    h2 {
        @include dk-section-title(center);
        margin-bottom: 16px;
    }

    .pills {
        list-style: none;
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px;
        margin: 0 auto 48px;
        padding: 0;

        li {
            padding: 7px 14px;
            border-radius: 999px;
            background: rgba(124, 252, 138, 0.1);
            border: 1px solid rgba(124, 252, 138, 0.35);
            color: $dk-body;
            font-size: 15px;
            font-weight: 600;
        }

        strong {
            color: $dk-accent;
            font-weight: 700;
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
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.35);
        padding: 40px;

        @media (max-width: $mobile-width) {
            padding: 24px;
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

<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";

    type Row = { date: string; title: string; sub: string };

    const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

    // "Sat., Jan. 16, 2027, 8:00 AM to 5:00 PM PT" -> { date: "Jan 16", rest: "8:00 AM to 5:00 PM PT" }
    // "Jan. 17 to 21, 2027" -> { date: "Jan 17–21", rest: "" }
    function parseWhen(when: string): { date: string; rest: string } {
        const m = when
            .trim()
            .match(/^(?:[A-Za-z]+\.?,\s*)?([A-Z][a-z]{2,8})\.?\s+(\d{1,2})(?:\s+to\s+(\d{1,2}))?(?:,?\s*\d{4})?(?:,|\s+at)?\s*(.*)$/);
        if (!m) return { date: when.trim(), rest: "" };
        const [, mon, d1, d2, rest] = m;
        return { date: `${mon.slice(0, 3)} ${d1}${d2 ? "–" + d2 : ""}`, rest: rest.trim() };
    }

    function toRows(schedule: { label?: string; when?: string; note?: string }[]): Row[] {
        const rows: Row[] = [];
        for (const it of schedule) {
            if (!it?.label?.trim() || !it?.when?.trim()) continue;
            const { date, rest } = parseWhen(it.when);
            const time = /tba/i.test(rest) ? "" : rest;
            const note = cap((it.note ?? "").split(";")[0].trim());
            rows.push({ date, title: it.label.trim(), sub: time || note });
        }
        return rows;
    }

    $: ev = $currentEvent;
    // Fallback when the CMS schedule is empty: build from the event's own fields.
    $: fallback = [
        { label: "Rules Workshop", when: ev?.rulesWorkshop?.date },
        { label: "Registration deadline", when: ev?.registration?.closes },
        { label: "Mock competition", when: ev?.mock?.date },
        { label: "Competition", when: [ev?.date, ev?.time].filter((x) => x?.trim()).join(", ") },
    ]
        .filter((i) => i.when?.trim())
        .map((i) => ({ label: i.label, when: i.when as string }));
    $: rows = toRows(ev?.schedule?.length ? ev.schedule : fallback);
    $: fee = ev?.registrationFee ?? 10;
    $: rules = ev?.rules;
</script>

<section id="dates" class="dates">
    <div class="wrap">
        <div class="intro" use:reveal>
            <p class="eyebrow">Key dates</p>
            <h2>{ev?.name ?? "BioBrawl"} schedule</h2>
            <p class="text">The ${fee} team deposit is refunded once your team finishes both rounds.</p>
            {#if rules}
                <a class="more" href={rules} rel="noopener noreferrer" target="_blank">Read the full rules →</a>
            {/if}
        </div>
        {#if rows.length}
            <ol class="list" use:reveal={{ delay: 80 }}>
                {#each rows as row}
                    <li>
                        <span class="when">{row.date}</span>
                        <span>
                            <span class="title">{row.title}</span>
                            {#if row.sub}<span class="sub">{row.sub}</span>{/if}
                        </span>
                    </li>
                {/each}
            </ol>
        {/if}
    </div>
</section>

<style lang="scss">
    .dates {
        @include dk-section;
    }

    .wrap {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(420px, 100%), 1fr));
        align-items: start;
        gap: 48px;
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .eyebrow {
        @include dk-eyebrow;
        margin-bottom: 8px;
        font-size: 14px;
        font-weight: 600;
        letter-spacing: 0.08em;
    }

    h2 {
        margin: 0 0 16px;
        font-size: 32px;
        line-height: 1.2;
        font-weight: 700;
        color: $dk-text;
    }

    .text {
        margin: 0 0 16px;
        font-size: 16px;
        line-height: 1.6;
        color: $dk-muted;
    }

    .more {
        font-size: 16px;
        font-weight: 600;
        color: $dk-accent;
        text-decoration: none;

        &:hover {
            text-decoration: underline;
        }

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 4px;
            border-radius: 4px;
        }
    }

    .list {
        list-style: none;
        margin: 0;
        padding: 0;
        border-bottom: 1px solid rgba(0, 224, 0, 0.18);
    }

    li {
        display: grid;
        grid-template-columns: 112px 1fr;
        gap: 24px;
        padding: 16px 0;
        border-top: 1px solid rgba(0, 224, 0, 0.18);

        @media (max-width: $small-phone-width) {
            grid-template-columns: 84px 1fr;
            gap: 16px;
        }
    }

    .when {
        font-size: 16px;
        font-weight: 700;
        color: $dk-accent;
    }

    .title {
        display: block;
        font-size: 16px;
        font-weight: 600;
        color: $dk-text;
    }

    .sub {
        font-size: 14px;
        color: #93b59b;
    }
</style>

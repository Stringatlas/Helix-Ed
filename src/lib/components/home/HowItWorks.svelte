<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
    import BuzzerRound from "$lib/components/icons/BuzzerRound.svelte";
    import BusinessSide from "$lib/components/icons/BusinessSide.svelte";

    const noYear = (s: string) => s.replace(/,?\s*20\d\d/g, "").trim();

    $: items = ($currentEvent?.schedule ?? []).filter((i) => i?.label?.trim() && i?.when?.trim());
    // `list` is passed explicitly so each `$:` below depends on `items`;
    // closing over it would let Svelte run them before `items` is set.
    type Item = (typeof items)[number];
    const find = (list: Item[], re: RegExp) => list.find((i) => re.test(i.label ?? ""));

    $: buzzer = find(items, /buzzer/i);
    $: caseOut = find(items, /case.*releas|releas.*case/i);
    $: pitch = find(items, /presentation(?!.*releas)|pitch/i);

    $: buzzerChip = buzzer?.when ? noYear(buzzer.when) : "Saturday, Jan 16";
    $: caseChip = pitch?.when
        ? `${caseOut?.when ? `Case out ${noYear(caseOut.when)} · ` : ""}Pitch ${noYear(pitch.when)}`
        : "Case out Jan 9 · Pitch Jan 22–24";

    $: teamSize = $currentEvent?.teamSize ?? "3-5";
    $: grades = $currentEvent?.grades ?? "6-12";
</script>

<section id="how" class="how">
    <h2>How it works</h2>
    <p class="intro">
        BioBrawl consists of two events. Teams of {teamSize} students in grades {grades} participate
        in both, and the entire competition is held online.
    </p>
    <div class="grid">
        <article class="card" use:reveal>
            <div class="head">
                <div class="tile"><BuzzerRound size={38} /></div>
                <div>
                    <p class="chip">{buzzerChip}</p>
                    <h3>Buzzer round</h3>
                </div>
            </div>
            <p class="body">
                A Science Bowl-style round covering the life sciences. Toss-up and bonus questions
                assess both subject knowledge and the ability to apply it.
            </p>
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
            <p class="body">
                Teams receive a biotech case with accompanying data, develop an investment
                recommendation grounded in clear scientific and business criteria, present it to a
                client, and respond to questions from a judging panel.
            </p>
            <p class="note">
                <strong>On AI tools:</strong> Teams may use any tools they choose. During the Q&amp;A,
                judges will ask teams to explain the reasoning behind their recommendation.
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

    .intro {
        max-width: 660px;
        margin: 0 auto 48px;
        text-align: center;
        font-size: 18px;
        line-height: 1.7;
        color: $dk-muted;
    }

    .grid {
        max-width: 1240px;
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
        line-height: 1.75;
        color: $dk-muted;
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

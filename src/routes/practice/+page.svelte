<script lang="ts">
    import InfoPage from "$lib/components/InfoPage.svelte";
    import Seo from "$lib/components/Seo.svelte";
    // Retired 2024 and 2025 questions only, each checked against the live bank.
    // Never add 2026 or upcoming questions here (docs/seo-plan.md).
    import questions from "$lib/data/practice-questions.json";

    type Part = { q: string; choices?: { letter: string; text: string }[]; a: string; accept?: string[]; why: string };
    type Question = { category: string; year: number; tossup: Part; bonus?: Part };

    const all = questions as Question[];
    const groups = [...new Set(all.map((q) => q.category))].map((name) => ({
        name,
        id: name.toLowerCase().replace(/[^a-z]+/g, "-"),
        items: all.filter((q) => q.category === name),
    }));
    // Multiple choice answers are stored as a letter; show the wording too.
    const answer = (p: Part) => {
        const c = p.choices?.find((c) => c.letter === p.a);
        return c ? `${c.letter}) ${c.text}` : p.a;
    };
    const parts = (q: Question) => [
        { label: "Toss-up, 4 points", part: q.tossup },
        ...(q.bonus ? [{ label: "Bonus, 10 points", part: q.bonus }] : []),
    ];
</script>

<Seo
    title="Biology Buzzer Practice Questions, Grades 6–12 | BioBrawl"
    description="Past BioBrawl biology buzzer questions with answers and short explanations. Practice toss-ups and bonuses for a biology bowl, Science Bowl or class review."
    path="/practice"
/>

<InfoPage
    title="Biology buzzer practice questions"
    lede="Questions from past BioBrawl competitions, with answers and short explanations. Use them for a team practice, a biology club or a class review."
>
    <section>
        <h2>How to practice</h2>
        <p>
            Have one person read each toss-up aloud, and buzz as soon as you know it. The first correct answer earns 4 points
            and a bonus worth 10, which your whole team can discuss.
        </p>
        <nav aria-label="Question topics">
            <ul class="topics">
                {#each groups as g}<li><a href="#{g.id}">{g.name}</a></li>{/each}
            </ul>
        </nav>
    </section>

    {#each groups as g}
        <section id={g.id}>
            <h2>{g.name}</h2>
            <ol class="questions">
                {#each g.items as item}
                    <li>
                        {#each parts(item) as { label, part }}
                            <div class="part">
                                <p class="label">{label}</p>
                                <p class="q">{part.q}</p>
                                {#if part.choices}
                                    <ul class="choices">
                                        {#each part.choices as c}<li><strong>{c.letter})</strong> {c.text}</li>{/each}
                                    </ul>
                                {/if}
                                <details>
                                    <summary>Show answer</summary>
                                    <p><strong>{answer(part)}</strong>{#if part.accept?.length}&nbsp;(also accept: {part.accept.join(", ")}){/if}</p>
                                    <p>{part.why}</p>
                                </details>
                            </div>
                        {/each}
                    </li>
                {/each}
            </ol>
        </section>
    {/each}

    <section>
        <h2>Ready for a real match?</h2>
        <p>
            The buzzer round is half of BioBrawl. The other half is a
            <a href="/biology-case-competition">biotech case competition</a>, with a sample case you can try next.
        </p>
        <a class="cta" href="/">See dates and register</a>
    </section>
</InfoPage>

<style lang="scss">
    .topics {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 24px;
        padding: 0;
        list-style: none;

        li {
            margin: 0;
        }

        a {
            display: inline-block;
            padding: 8px 0;
        }
    }

    .questions {
        max-width: 760px;
        padding-left: 24px;

        > li {
            margin: 0 0 32px;
            padding-left: 6px;

            &::marker {
                font-weight: 700;
                color: $dk-text;
            }
        }
    }

    .part + .part {
        margin-top: 20px;
    }

    .label {
        margin: 0 0 4px;
        font-size: 15px;
        font-weight: 600;
        color: $dk-muted;
    }

    .q {
        margin: 0 0 10px;
        color: $dk-text;
    }

    .choices {
        margin: 0 0 10px;
        padding: 0;
        list-style: none;

        li {
            margin: 0 0 4px;
        }
    }

    summary {
        display: inline-block;
        padding: 8px 0;
        font-size: 16px;
        font-weight: 600;
        color: $dk-accent;
        cursor: pointer;
    }

    details p {
        margin-bottom: 8px;
    }
</style>

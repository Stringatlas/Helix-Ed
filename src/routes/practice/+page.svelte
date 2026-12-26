<script lang="ts">
    import InfoPage from "$lib/components/InfoPage.svelte";
    import PageSection from "$lib/components/PageSection.svelte";
    import QuestionCard from "$lib/components/QuestionCard.svelte";
    import FinalCta from "$lib/components/home/FinalCta.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import { topics } from "$lib/practice";

    let topic: string | null = null;
    let right = 0;
    let tried = 0;

    function answered(e: CustomEvent<boolean>) {
        tried += 1;
        if (e.detail) right += 1;
    }
</script>

<Seo
    title="Biology Bowl Practice Questions, Grades 6–12 | BioBrawl"
    description="Past BioBrawl biology buzzer questions with answers and short explanations. Practice toss-ups and bonuses for a biology bowl, Science Bowl or class review."
    path="/practice"
/>

<InfoPage
    title="Biology bowl practice questions"
    lede="Buzzer questions from past BioBrawl competitions, with answers and short explanations. Use them for a team practice, a biology club or a class review."
/>

<div class="body">
    <PageSection
        title="Pick a topic and buzz in"
        intro="With a team, have one person read each toss-up aloud. The first correct answer earns 4 points and a bonus worth 10, which your whole team can discuss."
    >
        <div class="bar">
            <div class="chips" role="group" aria-label="Topic">
                <button type="button" class:on={topic === null} aria-pressed={topic === null} on:click={() => (topic = null)}>All topics</button>
                {#each topics as t}
                    <button type="button" class:on={topic === t.id} aria-pressed={topic === t.id} on:click={() => (topic = t.id)}>{t.name}</button>
                {/each}
            </div>
            <p class="score" aria-live="polite">{#if tried}Multiple choice: <strong>{right} of {tried}</strong> correct{/if}</p>
        </div>

        {#each topics as t}
            <section id={t.id} hidden={topic !== null && topic !== t.id}>
                <h3>{t.name}</h3>
                <div class="grid">
                    {#each t.items as q}
                        <article>
                            <QuestionCard label="Toss-up, 4 points" part={q.tossup} on:answered={answered} />
                            {#if q.bonus}<QuestionCard label="Bonus, 10 points" part={q.bonus} on:answered={answered} />{/if}
                        </article>
                    {/each}
                </div>
            </section>
        {/each}

        <p class="next">Next, try the other half of BioBrawl: a <a href="/biology-case-competition#sample-case">sample biotech case</a>.</p>
    </PageSection>
    <FinalCta />
</div>

<style lang="scss">
    .body {
        font-family: Montserrat, sans-serif;
        color: $dk-body;
        background: $dk-page-bg;
    }

    .bar {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px 24px;
        margin-bottom: 40px;
    }

    .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;

        button {
            @include case-choice;

            & {
                border-radius: $dk-radius-pill;
                padding: 10px 18px;
            }
        }
    }

    .score {
        margin: 0;
        font-size: 16px;

        strong {
            color: $dk-text;
        }
    }

    section {
        margin-bottom: 56px;
        scroll-margin-top: 96px;
    }

    h3 {
        margin: 0 0 20px;
        font-size: 26px;
        font-weight: 700;
        color: $dk-text;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 370px), 1fr));
        gap: 24px;
        align-items: start;
    }

    article {
        @include dk-card;
        padding: 26px 28px;

        @media (max-width: $mobile-width) {
            padding: 20px;
        }
    }

    article :global(.part + .part) {
        margin-top: 24px;
        padding-top: 24px;
        border-top: 1px solid $dk-card-border;
    }

    .next {
        margin: 0;
        font-size: 18px;
        text-align: center;

        a {
            color: $dk-accent;
        }
    }
</style>

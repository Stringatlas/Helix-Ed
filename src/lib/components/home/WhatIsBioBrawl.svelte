<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";

    /** Years with a published results page, newest first. */
    export let resultYears: string[] = [];

    // Same categories as the "What topics will be covered" FAQ.
    const topics = [
        "Cell and molecular biology",
        "Genetics and evolution",
        "Ecology",
        "Human biology",
        "Animals",
        "Plants",
    ];

    $: prizes = $currentEvent?.prizes;
    $: teamSize = ($currentEvent?.teamSize ?? "3-5").replace("-", "–");
</script>

<section id="what" class="what">
    <div class="inner">
        <div class="intro">
            <h2>What is BioBrawl?</h2>
            <p>
                BioBrawl is an online biology competition for middle and high school students, organized by
                university students at the nonprofit <a href="https://helix-ed.org">HelixEd</a>. Teams of {teamSize}
                compete over Zoom in two rounds: a biology bowl played with buzzers, and a biotech case
                competition, where you study a real biotech case, weigh the science and the business, then
                pitch an investment recommendation and defend it live.
            </p>
            <p>
                No finance background needed. If you don't have a team, we can match you with teammates.
            </p>
            <a class="more" href="/about">Meet the team and see past schools</a>
        </div>

        <div class="cols">
            <div class="panel">
                <h3>Biology topics</h3>
                <ul>
                    {#each topics as topic}
                        <li>{topic}</li>
                    {/each}
                </ul>
            </div>

            <div class="panel">
                <h3>Divisions and prizes</h3>
                <ul>
                    <li><strong>Middle school:</strong> grades 6–8</li>
                    <li><strong>High school:</strong> grades 9–12, and mixed teams</li>
                    {#if prizes?.first && prizes?.second && prizes?.third}
                        <li>
                            <strong>Top teams in each division:</strong>
                            ${prizes.first}, ${prizes.second} and ${prizes.third}
                        </li>
                    {/if}
                </ul>
            </div>

            {#if resultYears.length}
                <div class="panel">
                    <h3>Past competitions</h3>
                    <ul>
                        {#each resultYears as year}
                            <li><a href="/results/{year}">BioBrawl {year} results</a></li>
                        {/each}
                    </ul>
                </div>
            {/if}
        </div>
    </div>
</section>

<style lang="scss">
    .what {
        @include dk-section;
    }

    .inner {
        max-width: var(--content-max);
        margin: 0 auto;
    }

    .intro {
        max-width: 820px;
        margin-bottom: 40px;

        p {
            margin: 0 0 16px;
            font-size: 18px;
            line-height: 1.65;
            color: $dk-body;
        }
    }

    h2 {
        margin: 0 0 20px;
        font-size: 32px;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            font-size: 26px;
        }
    }

    a {
        color: $dk-accent;
        font-weight: 600;

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 4px;
            border-radius: 4px;
        }
    }

    .cols {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 300px), 1fr));
        gap: 32px;
    }

    .panel {
        border-top: 2px solid $dk-accent;
        padding-top: 20px;
    }

    h3 {
        margin: 0 0 14px;
        font-size: 22px;
        font-weight: 700;
        color: $dk-text;
    }

    ul {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        gap: 10px;
        font-size: 16px;
        line-height: 1.5;
        color: $dk-muted;

        strong {
            color: $dk-text;
        }
    }
</style>

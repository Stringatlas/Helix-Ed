<script lang="ts">
    /** Pick a recommendation, hear the pushback, then see new data. No choice is marked right. */
    import TrialChart from "./TrialChart.svelte";

    const options = [
        {
            name: "Invest",
            for: "The deal breaks even if LB7 has about a 27% chance of working. Its first trial cleared infections in 13 of 20 patients, against 8 of 20 without it.",
            ask: "That is a gap of five patients. Why are you sure it was the drug and not luck?",
        },
        {
            name: "Wait",
            for: "A rival antibiotic reports its own trial in 10 months. Waiting costs little, and the fund would know what LB7 has to beat.",
            ask: "Larkmoor has eight months of money left. What if it is gone, or costs twice as much, by then?",
        },
        {
            name: "Pass",
            for: "Only 6,000 patients a year could use LB7. Even if every one of them got it, sales would stop at $180 million.",
            ask: "Resistant infections may keep spreading. Would you still pass if the 6,000 doubled?",
        },
    ];
    let pick: number | null = null;
    let update = false;
    let after: "same" | "changed" | null = null;

    function choose(i: number) {
        pick = i;
        after = null;
    }
</script>

<div class="choices" role="group" aria-label="Your recommendation">
    {#each options as o, i}
        <button type="button" class:on={pick === i} aria-pressed={pick === i} on:click={() => choose(i)}>{o.name}</button>
    {/each}
</div>

<div class="panels" aria-live="polite">
    {#if pick === null}
        <p class="empty">Choose one to hear the best argument for it, and what a judge would ask you.</p>
    {:else}
        <div class="card">
            <h3>Your best argument</h3>
            <p>{options[pick].for}</p>
        </div>
        <div class="card">
            <h3>What a judge would ask</h3>
            <p>{options[pick].ask}</p>
        </div>
    {/if}
</div>

{#if pick !== null}
    <div class="card update">
        <div>
            <h3>Then the data changes</h3>
            <p>A good team knows what would change its mind. Six-month results have just come in.</p>
            {#if !update}
                <button type="button" on:click={() => (update = true)}>Show the new results</button>
            {:else}
                <p>Some infections came back in both groups. LB7 is still ahead, with 11 patients clear against 7. Do you still say “{options[pick].name}”?</p>
                <div class="row" role="group" aria-label="After the new data">
                    <button type="button" class:on={after === "same"} aria-pressed={after === "same"} on:click={() => (after = "same")}>Yes, same answer</button>
                    <button type="button" class:on={after === "changed"} aria-pressed={after === "changed"} on:click={() => (after = "changed")}>No, I’d change it</button>
                </div>
                {#if after}
                    <p class="reply">
                        {after === "same"
                            ? "That works if you say why. The gap shrank from five patients to four, so explain why that is not enough to move you."
                            : "Changing your answer is fine. Say which number moved you, and by how much."}
                    </p>
                {/if}
            {/if}
        </div>
        {#if update}
            <div class="chart"><TrialChart weeks={[0, 2, 4, 8, 12, 26]} treated={[0, 25, 45, 60, 65, 55]} control={[0, 15, 25, 35, 40, 35]} /></div>
        {/if}
    </div>
{/if}

<style lang="scss">
    .choices {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        margin-bottom: 24px;

        button {
            min-height: 64px;
            font-size: 20px;
        }

        @media (max-width: $mobile-width) {
            gap: 8px;

            button {
                font-size: 17px;
            }
        }
    }

    button {
        @include case-choice;
    }

    .panels {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }

    .empty {
        grid-column: 1 / -1;
        margin: 0;
        text-align: center;
        font-size: 17px;
        line-height: 1.6;
    }

    .card {
        @include dk-card;
        padding: 26px 30px;

        @media (max-width: $mobile-width) {
            padding: 20px;
        }
    }

    h3 {
        margin: 0 0 8px;
        font-size: 20px;
        font-weight: 700;
        color: $dk-text;
    }

    p {
        margin: 0;
        font-size: 17px;
        line-height: 1.6;
    }

    .update {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 380px), 1fr));
        gap: 28px 40px;
        align-items: center;
        margin-top: 24px;

        button {
            margin-top: 18px;
        }

        p + p {
            margin-top: 12px;
        }
    }

    .row {
        display: flex;
        flex-wrap: wrap;
        gap: 0 12px;
    }

    .reply {
        margin-top: 18px;
        color: $dk-text;
    }

    .chart {
        min-width: 0;
    }
</style>

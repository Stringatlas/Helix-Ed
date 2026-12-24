<script lang="ts">
    import InfoPage from "$lib/components/InfoPage.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import { currentEvent } from "$lib/stores/stores";
    import { registrationOpen, registerHref } from "$lib/registration";
    import { newTabAttrs } from "$lib/util";

    $: fee = $currentEvent?.registrationFee ?? 10;

    // An invented case, written for this page. Never put a live or upcoming
    // BioBrawl case here, or anything that hints at its topic.
    const rows = [
        ["What it makes", "A feed powder that helps honeybees survive winter", "A paper strip that finds tomato blight before spots show"],
        ["Test so far", "12 hives. 5 of 6 treated hives survived, and 3 of 6 untreated hives survived.", "200 leaves. It caught 92 of 100 infected leaves and wrongly flagged 15 of 100 healthy ones."],
        ["Cost to make", "$6 per hive", "$2 per strip"],
        ["Price", "$15 per hive", "$3 per strip"],
        ["Buyers so far", "8 beekeepers, 400 hives a year", "3 farms, 2,000 strips a year"],
        ["Money left", "5 months", "14 months"],
        ["Plan for the $25,000", "Test 60 more hives over one winter", "Test strips on four farms for one season"],
    ];
</script>

<Seo
    title="Biology Case Competition for High School | BioBrawl"
    description="An online biology and biotech case competition for grades 6–12. See how the case round works, how teams are judged, and try a short sample case."
    path="/biology-case-competition"
/>

<InfoPage
    title="A biology case competition for middle and high school"
    lede="Study a biotech case, decide where the money should go, and defend your choice to judges. It is one of the two rounds in BioBrawl, and no finance background is needed."
>
    <section>
        <h2>What is a biology case competition?</h2>
        <p>
            A case competition gives every team the same real-world problem and a deadline. Your team researches it,
            agrees on an answer, and presents that answer to judges.
        </p>
        <p>
            In a biology case competition, the problem starts with science. BioBrawl's is a <strong>biotech case
            competition</strong>: you weigh the evidence behind a treatment or product alongside the business that has to
            pay for it, then recommend whether to invest.
        </p>
    </section>

    <section>
        <h2>How the case round works</h2>
        <ol>
            <li><strong>Get the case.</strong> Every team receives it at the same time. The 2027 case comes out January 9.</li>
            <li><strong>Work on it for about two weeks.</strong> Read the science, check the numbers and use outside sources, with citations.</li>
            <li><strong>Meet a mentor.</strong> Teams can sign up for a slot between January 17 and 21.</li>
            <li><strong>Present live on Zoom.</strong> You have up to 15 minutes to present, then 10 minutes of questions from the judges. Presentations run January 22 to 24.</li>
        </ol>
        <p>The case round counts for half of your overall BioBrawl score. The <a href="/practice">biology buzzer round</a> is the other half.</p>
    </section>

    <section id="sample-case">
        <h2>Try a sample case: bees or tomatoes?</h2>
        <p>
            This short case is made up, companies and numbers included. It takes about 20 minutes with a team or a biology class.
        </p>
        <p>
            A small-town science fund has <strong>$25,000</strong> to give to one student startup. Both finalists have an early
            test, a few buyers and a plan. <strong>Which one should the fund choose, and why?</strong>
        </p>
        <div class="table" role="region" aria-label="Sample case data" tabindex="-1">
            <table>
                <thead>
                    <tr><th scope="col"><span class="sr">Detail</span></th><th scope="col">HiveGuard</th><th scope="col">SproutCheck</th></tr>
                </thead>
                <tbody>
                    {#each rows as [label, hive, sprout]}
                        <tr><th scope="row">{label}</th><td data-label="HiveGuard">{hive}</td><td data-label="SproutCheck">{sprout}</td></tr>
                    {/each}
                </tbody>
            </table>
        </div>
        <h3>Talk it through</h3>
        <ul>
            <li>Which test would you trust more, and what is missing from each one?</li>
            <li>How much does each startup earn in a year, after the cost of making its product?</li>
            <li>What happens if a farmer sprays a healthy field because of a false alarm?</li>
            <li>What one result would change your mind?</li>
        </ul>
        <details>
            <summary>See how one team might answer</summary>
            <p>
                <strong>Our pick is SproutCheck.</strong> Its test used 200 leaves, so we trust the result more. HiveGuard's
                treated hives did better, but the gap was only two hives, and that could be luck.
            </p>
            <p>
                <strong>The best argument against us is money.</strong> HiveGuard keeps $9 per hive, or $3,600 a year.
                SproutCheck keeps $1 per strip, or $2,000 a year. HiveGuard also runs out of cash sooner, so waiting could end it.
            </p>
            <p>
                <strong>The biggest risk is false alarms.</strong> When blight is rare, most warnings could come from healthy
                plants. We would ask SproutCheck to report false alarms on real farms before growing.
            </p>
            <p>
                <strong>We would switch</strong> if a larger HiveGuard test showed the same survival gap. Another team could choose
                HiveGuard and score just as well with a stronger argument.
            </p>
        </details>
    </section>

    <section>
        <h2>What judges look for</h2>
        <p>Judges use the same rubric for every team. They may consider:</p>
        <ul>
            <li>Whether the science is accurate</li>
            <li>How well you use evidence and research</li>
            <li>Whether your reasoning supports your recommendation</li>
            <li>How clearly you present, and whether everyone takes part</li>
            <li>How you answer questions and defend your thinking</li>
        </ul>
        <p>The final rubric is released to teams before presentations begin.</p>
    </section>

    <section>
        <h2>Common questions</h2>
        <h3>Do we need to know finance?</h3>
        <p>No. If you can compare evidence and explain a decision, you can do the case. An optional Business Day workshop covers the basics.</p>
        <h3>Can middle school students enter?</h3>
        <p>Yes. BioBrawl is open to grades 6–12, with separate prizes for middle school and high school teams.</p>
        <h3>Is it online?</h3>
        <p>Yes. Both rounds take place on Zoom.</p>
        <h3>Can our team enter only the case round?</h3>
        <p>Teams need to finish both the buzzer round and the case round to be eligible for awards and the deposit refund.</p>
        <h3>What does it cost?</h3>
        <p>A ${fee} deposit per team of 3 to 5, refunded when your team finishes both rounds.</p>
        <p>The <a href="/faq">BioBrawl FAQ</a> covers AI rules, teammates and prizes.</p>
        {#if $registrationOpen}
            <a class="cta" href={$registerHref} {...newTabAttrs($registerHref)}>Register your team</a>
        {:else}
            <a class="cta" href="/">See BioBrawl dates</a>
        {/if}
    </section>
</InfoPage>

<style lang="scss">
    .table {
        max-width: 900px;
        margin: 24px 0 8px;
    }

    table {
        width: 100%;
        border-collapse: collapse;
        font-size: 16px;
        line-height: 1.5;
    }

    th,
    td {
        padding: 14px 20px 14px 0;
        text-align: left;
        vertical-align: top;
        border-bottom: 1px solid $dk-card-border;
    }

    th {
        color: $dk-text;
        font-weight: 700;
    }

    tbody th {
        width: 24%;
    }

    .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip-path: inset(50%);
    }

    details {
        max-width: 720px;
        margin-top: 24px;
        padding: 18px 0;
        border-top: 1px solid $dk-card-border;
        border-bottom: 1px solid $dk-card-border;
    }

    summary {
        min-height: 28px;
        font-size: 17px;
        font-weight: 700;
        color: $dk-accent;
        cursor: pointer;
    }

    details[open] summary {
        margin-bottom: 16px;
    }

    // Two startups side by side don't fit a phone, so each row stacks.
    @media (max-width: $mobile-width) {
        thead {
            display: none;
        }

        tr {
            display: block;
            padding: 14px 0;
            border-bottom: 1px solid $dk-card-border;
        }

        tbody th,
        td {
            display: block;
            width: auto;
            padding: 4px 0;
            border: 0;
        }

        td::before {
            content: attr(data-label) ": ";
            font-weight: 700;
            color: $dk-text;
        }
    }
</style>

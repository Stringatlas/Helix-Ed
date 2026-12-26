<script lang="ts">
    import InfoPage from "$lib/components/InfoPage.svelte";
    import PageSection from "$lib/components/PageSection.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import FaqCard from "$lib/components/FaqCard.svelte";
    import FinalCta from "$lib/components/home/FinalCta.svelte";
    import Exhibit from "$lib/components/case/Exhibit.svelte";
    import PhageCycle from "$lib/components/case/PhageCycle.svelte";
    import TrialChart from "$lib/components/case/TrialChart.svelte";
    import PatientsChart from "$lib/components/case/PatientsChart.svelte";
    import CashChart from "$lib/components/case/CashChart.svelte";
    import DealChart from "$lib/components/case/DealChart.svelte";
    import Decision from "$lib/components/case/Decision.svelte";
    import Icon from "$lib/components/faq/Icon.svelte";
    import { reveal } from "$lib/actions/reveal";
    import { currentEvent } from "$lib/stores/stores";

    $: fee = $currentEvent?.registrationFee ?? 10;

    // Larkmoor Bio and every number in its case are invented for this page.
    // Never put a live or upcoming BioBrawl case here, or anything that hints at it.
    const steps = [
        { icon: "doc", when: "January 9", title: "Get the case", text: "Every team gets the same case on the same day." },
        { icon: "flask", when: "About two weeks", title: "Do the research", text: "Read the science, check the numbers and cite outside sources." },
        { icon: "team", when: "January 17 to 21", title: "Meet a mentor", text: "Sign up for a slot and test your thinking on someone new." },
        { icon: "mic", when: "January 22 to 24", title: "Pitch and defend it", text: "Present for up to 15 minutes on Zoom, then take 10 minutes of questions." },
    ] as const;

    const facts = [
        { k: "Company", v: "Larkmoor Bio" },
        { k: "Product", v: "LB7, a mix of phages" },
        { k: "Treats", v: "Infected knee and hip implants" },
        { k: "On the table", v: "$20 million for a 25% share" },
    ];

    const clarifying = [
        { q: "What is a phage?", a: "A virus that infects bacteria. Each kind attacks only certain bacteria, and it does not infect human cells." },
        { q: "Why are infected implants so hard to treat?", a: "Bacteria can cover the metal in a slimy layer called a biofilm. Antibiotics struggle to get through it, so many patients need another surgery." },
        { q: "How does the fund make money?", a: "It owns part of the company. If LB7 works, that part becomes worth more and the fund can sell it." },
        { q: "Was LB7 safe in the trial?", a: "None of the 20 treated patients had a serious side effect linked to it. A rare problem could still be missed in a group that small." },
    ];

    const others = [
        { name: "Surgery and antibiotics", proof: "Used in every hospital. Cleared 40% of infections in this trial.", catch: "Fails often when the bacteria are resistant." },
        { name: "Adding LB7", proof: "Cleared 65% in a trial of 40 patients.", catch: "Each patient’s bacteria must be tested first, to check that LB7 can kill them." },
        { name: "A rival’s new antibiotic", proof: "Kills resistant Staph in the lab. First patient results come in 10 months.", catch: "No patient has been cured with it yet." },
    ];

    const judges = [
        { title: "Accurate science", text: "You understand the biology and say what is still unknown." },
        { title: "Real evidence", text: "Your claims rest on data and research, with sources." },
        { title: "Sound reasoning", text: "Your numbers and facts lead to your recommendation." },
        { title: "A clear pitch", text: "It is easy to follow, and everyone takes part." },
        { title: "A strong defense", text: "You answer the judges’ questions clearly and directly." },
    ];

    $: faqs = [
        { q: "Do we need to know finance?", a: "No. If you can compare evidence and explain a decision, you can do the case. The optional workshop on January 2 covers the basics." },
        { q: "Can middle school students enter?", a: "Yes. BioBrawl is open to grades 6–12, with separate prizes for middle school and high school teams." },
        { q: "Is it online?", a: "Yes. Both rounds take place on Zoom." },
        { q: "Can our team enter only the case round?", a: "Teams need to finish both the buzzer round and the case round to be eligible for awards and the deposit refund." },
        { q: "What does it cost?", a: `A $${fee} deposit per team of 3 to 5, refunded when your team finishes both rounds.` },
        { q: "How much does the case count?", a: "Half of your overall BioBrawl score. The biology buzzer round is the other half." },
    ];
</script>

<Seo
    title="Biology Case Competition for High School | BioBrawl"
    description="An online biology and biotech case competition for grades 6–12. Work through a sample biotech case with charts, and see how teams are judged."
    path="/biology-case-competition"
/>

<InfoPage
    title="A biology case competition for middle and high school"
    lede="Every team gets the same biotech case. You weigh the science and the money, make a recommendation, and defend it to judges."
>
    <svelte:fragment slot="actions"><a class="cta" href="#sample-case">Try a sample case</a></svelte:fragment>

    <PageSection
        title="How the case round works"
        intro="BioBrawl pairs a biology buzzer round with a biotech case competition. The case round is where you act as the experts, and no finance background is needed."
    >
        <ol class="steps">
            {#each steps as s, i}
                <li use:reveal={{ delay: i * 70 }}>
                    <div class="tile"><Icon name={s.icon} size={28} /></div>
                    <p class="when">{s.when}</p>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                </li>
            {/each}
        </ol>
    </PageSection>

    <PageSection id="sample-case" band title="Sample case: can a virus save a knee?" intro="Work through it alone or with a team in about 20 minutes. The company and all of its numbers are made up for practice.">
        <div class="prompt">
            <div class="brief">
                <h3>Your client</h3>
                <p>
                    A health fund has $20 million to invest. Larkmoor Bio wants all of it. The company uses <strong>phages</strong>,
                    viruses that kill bacteria, to clear infections that antibiotics can’t.
                </p>
                <p>
                    Its first product, LB7, treats infected knee and hip implants. One small trial went well. The next one is bigger,
                    and Larkmoor can’t pay for it alone.
                </p>
                <p class="ask">Should the fund invest, wait or pass?</p>
            </div>
            <dl class="facts">
                {#each facts as f}<div><dt>{f.k}</dt><dd>{f.v}</dd></div>{/each}
            </dl>
        </div>

        <h3 class="sub">Questions worth asking first</h3>
        <div class="asks two">
            {#each clarifying as c}<FaqCard question={c.q} answer={c.a} />{/each}
        </div>

        <h3 class="sub">The exhibits</h3>
        <div class="exhibits">
            <Exhibit n={1} title="How a phage kills a bacterium" question="What are the pros and cons of being so picky?" answer="LB7 leaves helpful bacteria alone. But doctors must first check that it matches the patient’s bacteria, and bacteria can also become resistant to phages.">
                <PhageCycle />
            </Exhibit>
            <Exhibit n={2} title="Patients free of infection in the first trial" question="Would you trust a trial this size?" answer="Each group had 20 patients, so 65% against 40% is 13 patients against 8. A gap of five people could still be luck. It is a good reason to run a bigger trial, but it doesn’t prove LB7 works.">
                <TrialChart weeks={[0, 2, 4, 8, 12]} treated={[0, 25, 45, 60, 65]} control={[0, 15, 25, 35, 40]} />
            </Exhibit>
            <Exhibit n={3} title="Patients LB7 could treat each year" question="What are the most yearly sales LB7 could reach?" answer="6,000 patients × $30,000 = $180 million. Real sales would be lower, because not every patient would get it.">
                <PatientsChart />
            </Exhibit>
            <Exhibit n={4} title="What else could a surgeon use?" question="What would make a surgeon switch to LB7?" answer="Proof from a bigger trial that it clears more infections, and a fast, simple test to match it to the patient. If the rival antibiotic works on every strain, LB7 has to be clearly better.">
                <ul class="others">
                    {#each others as o}<li><h4>{o.name}</h4><p>{o.proof}</p><p><strong>The catch:</strong> {o.catch}</p></li>{/each}
                </ul>
            </Exhibit>
            <Exhibit n={5} title="How long Larkmoor’s money lasts" question="What is the least that gets Larkmoor to its trial result?" answer="18 months × $1.5 million = $27 million. Larkmoor has $12 million, so it needs at least $15 million more. At $20 million it has about three months to spare.">
                <CashChart />
            </Exhibit>
            <Exhibit n={6} title="What the fund gets for $20 million" question="How likely must success be for the fund to break even?" answer="$20 million ÷ $75 million is about 27%. If you think LB7 has a better chance than that, the deal pays off on average. It can still lose everything.">
                <DealChart />
            </Exhibit>
        </div>

        <h3 class="sub">Make the call</h3>
        <Decision />

        <details class="sample">
            <summary><span>Read one team’s recommendation</span><span class="chev" aria-hidden="true"><Icon name="chevron" size={16} stroke={24} /></span></summary>
            <div class="cols">
                <div><h4>Recommendation</h4><p>Invest the $20 million. The deal breaks even at a 27% chance of success, and we think LB7’s chance is higher than that.</p></div>
                <div><h4>Why</h4><p>LB7 cleared infections in 13 of 20 patients, against 8 of 20 without it. The money covers the next trial with about three months to spare.</p></div>
                <div><h4>Risks</h4><p>The trial was small, and a rival reports results eight months before Larkmoor does. If LB7 fails, the fund loses everything it put in.</p></div>
                <div><h4>Next steps</h4><p>Ask for a bigger trial and a faster matching test. We would change our minds if the rival clears more than 65% of infections.</p></div>
            </div>
        </details>
    </PageSection>

    <PageSection title="What judges look for" intro="Every team is scored with the same rubric, and there is no single right answer. Judges may consider:">
        <ul class="judges">
            {#each judges as j, i}<li use:reveal={{ delay: i * 60 }}><h3>{j.title}</h3><p>{j.text}</p></li>{/each}
        </ul>
        <p class="note">The final rubric is released to teams before presentations begin.</p>
    </PageSection>

    <PageSection band title="Common questions">
        <div class="asks">
            {#each faqs as f}<FaqCard question={f.q} answer={f.a} />{/each}
        </div>
        <p class="note">See the <a href="/faq">BioBrawl FAQ</a> for more, or warm up with <a href="/practice">buzzer practice questions</a>.</p>
    </PageSection>

    <FinalCta />
</InfoPage>

<style lang="scss">
    .cta {
        margin-top: 28px;
        @include dk-cta;
    }

    .steps,
    .judges {
        display: grid;
        gap: 24px;
        margin: 0;
        padding: 0;
        list-style: none;

        li {
            @include dk-card;
            padding: 28px;
        }

        h3 {
            margin: 0 0 8px;
            font-size: 20px;
            font-weight: 700;
            color: $dk-text;
        }

        p {
            margin: 0;
            font-size: 16px;
            line-height: 1.6;
        }
    }

    .steps {
        grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));

        .when {
            margin-bottom: 4px;
            font-size: 15px;
            font-weight: 600;
            color: $dk-accent;
        }
    }

    .judges {
        grid-template-columns: repeat(auto-fit, minmax(210px, 1fr));
    }

    .tile {
        width: 56px;
        height: 56px;
        margin-bottom: 18px;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 16px;
        color: $dk-accent;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
    }

    .prompt {
        @include dk-card;
        display: grid;
        grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
        gap: 32px 56px;
        padding: 36px 40px;

        @media (max-width: 1000px) {
            grid-template-columns: 1fr;
        }

        @media (max-width: $mobile-width) {
            padding: 24px 20px;
        }
    }

    .brief {
        h3 {
            margin: 0 0 12px;
            font-size: 24px;
            font-weight: 700;
            color: $dk-text;
        }

        p {
            margin: 0 0 14px;
            font-size: 18px;
            line-height: 1.6;
        }

        strong {
            color: $dk-text;
        }

        .ask {
            margin: 0;
            font-size: 22px;
            font-weight: 700;
            color: $dk-accent;
        }
    }

    .facts {
        display: grid;
        align-content: center;
        margin: 0;

        div {
            padding: 14px 0;
            border-bottom: 1px solid $dk-card-border;

            &:last-child {
                border-bottom: 0;
            }
        }

        dt {
            font-size: 15px;
        }

        dd {
            margin: 2px 0 0;
            font-size: 19px;
            font-weight: 700;
            color: $dk-text;
        }
    }

    .sub {
        margin: 56px 0 20px;
        font-size: 26px;
        font-weight: 700;
        color: $dk-text;

        @media (max-width: $mobile-width) {
            margin-top: 40px;
            font-size: 22px;
        }
    }

    .asks {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 440px), 1fr));
        gap: 12px 24px;
        align-items: start;
    }

    .two {
        @media (min-width: 1000px) {
            grid-template-columns: repeat(2, minmax(0, 1fr));
        }
    }

    .exhibits {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 28px;

        @media (max-width: 960px) {
            grid-template-columns: minmax(0, 1fr);
        }
    }

    // Three across only where each still has room for its chart.
    @media (min-width: 2100px) {
        .exhibits {
            grid-template-columns: repeat(3, minmax(0, 1fr));
        }
    }

    .others {
        margin: 0;
        padding: 0;
        list-style: none;

        li {
            padding: 16px 0;
            border-top: 1px solid $dk-card-border;

            &:first-child {
                padding-top: 0;
                border-top: 0;
            }
        }

        p {
            margin: 0 0 4px;
            font-size: 16px;
            line-height: 1.55;
        }

        strong {
            color: $dk-text;
        }
    }

    h4 {
        margin: 0 0 6px;
        font-size: 18px;
        font-weight: 700;
        color: $dk-text;
    }

    .sample {
        @include dk-card;
        margin-top: 24px;
        padding: 8px 30px;

        @media (max-width: $mobile-width) {
            padding: 6px 20px;
        }

        summary {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            min-height: 48px;
            font-size: 18px;
            font-weight: 600;
            color: $dk-text;
            cursor: pointer;
            list-style: none;

            &::-webkit-details-marker {
                display: none;
            }

            &:hover {
                color: $dk-accent;
            }

            &:focus-visible {
                outline: 3px solid $dk-accent;
                outline-offset: 2px;
            }
        }

        .chev {
            display: flex;
            align-items: center;
            justify-content: center;
            width: 26px;
            height: 26px;
            flex-shrink: 0;
            border: 1px solid rgba(60, 255, 90, 0.45);
            border-radius: 50%;
            color: $dk-accent;
            transition: transform 0.25s ease;
        }

        &[open] .chev {
            transform: rotate(180deg);
        }
    }

    .cols {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
        gap: 20px 32px;
        padding: 14px 0 22px;

        p {
            margin: 0;
            font-size: 16px;
            line-height: 1.6;
        }
    }

    .note {
        margin: 28px 0 0;
        font-size: 16px;
        line-height: 1.6;
        text-align: center;

        a {
            color: $dk-accent;
        }
    }
</style>

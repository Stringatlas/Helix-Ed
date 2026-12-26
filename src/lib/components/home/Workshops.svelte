<script lang="ts">

    // Same agenda as the public Information Document. Change both together.
    const days = [
        {
            name: "Business and Buzzer Day",
            date: "Saturday, January 2, 2027",
            hours: "10 AM–noon PT (1–3 PM ET)",
            sessions: [
                { time: "10:00–11:00 AM", title: "How to judge a biotech deal", text: "With Jiajia He. Learn what a company’s financial statements tell you, then work through a practice case based on a real drug company deal." },
                { time: "11:00–11:10 AM", title: "Presentation round overview", text: "Take a quick look at the format, including how teams may use AI." },
                { time: "11:10 AM–noon", title: "Buzzer practice", text: "Learn the rules, test your Zoom and buzzer setup, and play a short practice match." },
            ],
        },
        {
            name: "Science and Buzzer Day",
            date: "Sunday, January 3, 2027",
            hours: "1–3 PM PT (4–6 PM ET)",
            sessions: [
                { time: "1:00–1:55 PM", title: "Read a scientific paper", text: "With Angela Ling. Work in small groups to check the controls and sample size, then decide whether a figure supports the authors’ claim." },
                { time: "1:55–2:15 PM", title: "Getting into research", text: "Learn how to find a lab and contact researchers as a high school student." },
                { time: "2:15–3:00 PM", title: "More buzzer practice", text: "Play a longer practice match with moderator feedback." },
            ],
        },
    ];
</script>

<section id="workshops" class="workshops">
    <div class="intro">
        <p class="eyebrow">Optional workshops, January 2–3, 2027</p>
        <h2>Learn the skills behind the competition</h2>
        <p class="sub">Join either day or both. The two days start at different times. Session times below are Pacific and may shift by a few minutes.</p>
    </div>

    <div class="days">
        {#each days as day, index}
            <article class="day-card">
                <header class="day-head">
                    <div><p class="day-label">Day {index + 1}</p><h3>{day.name}</h3></div>
                    <p class="date">{day.date}<br /><strong>{day.hours}</strong></p>
                </header>
                <ol class="sessions">
                    {#each day.sessions as session}
                        <li>
                            <time>{session.time}</time>
                            <div><h4>{session.title}</h4><p>{session.text}</p></div>
                        </li>
                    {/each}
                </ol>
            </article>
        {/each}
    </div>
    <p class="access">Open to registered teams and students who filled out our interest form. We’ll email Zoom links before each day. Any team member may attend, and parents are welcome to watch.</p>
</section>

<style lang="scss">
    .workshops { scroll-margin-top: 100px; @include dk-section(72px); }
    .intro { max-width: 760px; margin: 0 auto 44px; text-align: center; }
    .eyebrow { margin: 0 0 12px; color: $dk-accent; font-size: 14px; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; }
    h2 { @include dk-section-title(center); margin: 0 0 14px; }
    .sub { margin: 0 auto; color: $dk-muted; font-size: 18px; line-height: 1.65; }
    .days { max-width: var(--content-max); margin: 0 auto; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 28px; }
    .day-card { @include dk-card; padding: 30px; }
    .day-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; padding-bottom: 20px; border-bottom: 1px solid rgba(255,255,255,.1); }
    .day-label { margin: 0 0 4px; color: $dk-accent; font-size: 13px; font-weight: 700; text-transform: uppercase; letter-spacing: .08em; }
    h3 { margin: 0; color: $dk-text; font-size: 25px; }
    .date { margin: 0; color: $dk-muted; font-size: 14px; line-height: 1.5; text-align: right; }
    .date strong { color: $dk-text; font-weight: 600; white-space: nowrap; }
    .sessions { list-style: none; padding: 6px 0 0; margin: 0; }
    .sessions li { display: grid; grid-template-columns: 118px minmax(0, 1fr); gap: 16px; padding: 18px 0; border-bottom: 1px solid rgba(255,255,255,.07); }
    .sessions li:last-child { border-bottom: 0; padding-bottom: 0; }
    time { color: $dk-accent; font-size: 13px; font-weight: 700; line-height: 1.5; }
    h4 { margin: 0 0 5px; color: $dk-text; font-size: 17px; }
    .sessions p { margin: 0; color: $dk-muted; line-height: 1.55; }
    .access { max-width: var(--content-max); margin: 28px auto 0; text-align: center; color: $dk-muted; line-height: 1.6; }
    @media (max-width: 900px) { .days { grid-template-columns: 1fr; } }
    @media (max-width: $mobile-width) {
        .intro { margin-bottom: 30px; }
        .sub { font-size: 16px; }
        .day-card { padding: 22px; }
        .day-head { align-items: flex-start; flex-direction: column; gap: 7px; }
        .date { text-align: left; }
        .sessions li { grid-template-columns: 1fr; gap: 5px; }
        time { font-size: 12px; }
    }
</style>

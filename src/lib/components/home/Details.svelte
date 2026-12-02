<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import { reveal } from "$lib/actions/reveal";
</script>

<section id="details" class="details">
    <div class="wrap">
        <p class="eyebrow">The details</p>
        <h2>Everything else you need to know</h2>

        <div class="grid">
            <div class="card" use:reveal>
                <h3>Who can join</h3>
                <p>Grades 6 to 12, in teams of 3 to 5. Your school can enter more than one team, and each student can be on one team. Middle school (grades 6 to 8) and high school (grades 9 to 12) teams win prizes separately. A team with any high school student counts as a high school team.</p>
            </div>
            <div class="card" use:reveal={{ delay: 80 }}>
                <h3>What you need</h3>
                <p>For the Buzzer Round, each player joins Zoom on two devices: one to play on, and one camera showing you, your workspace and your screen.</p>
            </div>
            <div class="card" use:reveal>
                <h3>Prizes</h3>
                <p>Over $2,500 in prizes. In each division: 1st place $600, 2nd $400, 3rd $200, plus $50 for the top team in each round. There are also $20 awards for Most Creative, Most Innovative, Best Speaker, Best Q&amp;A and Defense, and Best Research and Use of Evidence. Every participant gets a certificate. A team must finish both rounds to win any award.</p>
            </div>
            <div class="card" use:reveal={{ delay: 80 }}>
                <h3>Optional prep</h3>
                <p>Not required to compete: a rules workshop and mock competition on January 2, and a basic science research crash course on January 3. Times TBA.</p>
            </div>
            <div class="card" use:reveal>
                <h3>No team yet?</h3>
                <p>
                    Fill out the interest form and we'll match you with teammates. It's open to students from any school.
                    {#if $currentEvent?.registration?.interestForm}
                        <a href={$currentEvent.registration.interestForm}>Interest form</a>
                    {/if}
                </p>
            </div>
            <div class="card" use:reveal={{ delay: 80 }}>
                <h3>Who runs BioBrawl</h3>
                <p>
                    BioBrawl is run by <a href="https://helix-ed.org">HelixEd</a>, a 501(c)(3) nonprofit, and has run every year since 2024.
                    <a href="/results/2026">See past results</a>.
                    {#if $currentEvent?.contact}
                        Questions? Email <a href="mailto:{$currentEvent.contact}">{$currentEvent.contact}</a>.
                    {/if}
                </p>
            </div>
        </div>

        {#if $currentEvent?.rules}
            <div class="cta-row" use:reveal>
                <a class="doc-link" href={$currentEvent.rules}>
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
                        <path d="M14 3v5h5" />
                        <path d="M9 13h6M9 17h6" />
                    </svg>
                    Read the full Information Document
                </a>
            </div>
        {/if}
    </div>
</section>

<style lang="scss">
    .details {
        @include dk-section;
    }

    .wrap {
        max-width: 1240px;
        margin: 0 auto;
    }

    .eyebrow {
        @include dk-eyebrow;
    }

    h2 {
        @include dk-section-title;
        margin-bottom: 40px;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;

        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
            gap: 18px;
        }
    }

    .card {
        @include dk-card;
        padding: 32px;

        @media (max-width: $mobile-width) {
            padding: 24px;
        }
    }

    h3 {
        margin: 0 0 12px;
        font-size: 22px;
        font-weight: 700;
        color: $dk-text;
    }

    p {
        margin: 0;
        font-size: 16px;
        line-height: 1.75;
        color: $dk-muted;
    }

    a {
        color: $dk-accent;
        text-decoration: underline;
        text-underline-offset: 3px;
        overflow-wrap: anywhere;

        &:hover {
            color: $dk-green-hi;
        }

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 3px;
            border-radius: 4px;
        }
    }

    .cta-row {
        margin-top: 40px;
        display: flex;
        justify-content: center;
    }

    .doc-link {
        @include dk-cta;
        font-size: 17px;
        padding: 16px 32px;
        text-decoration: none;
        text-align: center;
        color: $dk-on-green;

        &:focus-visible {
            outline: 2px solid $dk-text;
            outline-offset: 3px;
            border-radius: $dk-radius-pill;
        }

        svg {
            flex: none;
        }

        @media (max-width: $mobile-width) {
            width: 100%;
            justify-content: center;
            font-size: 16px;
            padding: 14px 20px;
        }
    }
</style>

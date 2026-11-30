<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import Seo from "$lib/components/Seo.svelte";
    import { FileTextFill } from "svelte-bootstrap-icons";

    $: scheduleItems = ($currentEvent?.schedule ?? []).filter(
        (i) => i?.label?.trim() && i?.when?.trim()
    );

    const origin = "https://biobrawl.helix-ed.org";
    const online = {
        eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
        location: { "@type": "VirtualLocation", url: origin + "/" },
    };
    const eventJsonLd = {
        "@context": "https://schema.org",
        "@type": "Event",
        name: "BioBrawl 2027",
        description:
            "Online team biology competition for grades 6-12: a buzzer round and a live presentation round judged on Zoom.",
        startDate: "2027-01-16T08:00:00-08:00",
        endDate: "2027-01-24",
        eventStatus: "https://schema.org/EventScheduled",
        ...online,
        organizer: { "@type": "Organization", name: "HelixEd", url: "https://helix-ed.org/" },
        audience: { "@type": "EducationalAudience", educationalRole: "student" },
        offers: {
            "@type": "Offer",
            price: "10",
            priceCurrency: "USD",
            url: "https://www.zeffy.com/en-US/ticketing/2027-biobrawl-biology-bowl",
            availability: "https://schema.org/InStock",
        },
        subEvent: [
            {
                "@type": "Event",
                name: "BioBrawl 2027 Buzzer Round",
                startDate: "2027-01-16T08:00:00-08:00",
                endDate: "2027-01-16T17:00:00-08:00",
                ...online,
            },
            {
                "@type": "Event",
                name: "BioBrawl 2027 Presentation Round",
                startDate: "2027-01-22",
                endDate: "2027-01-24",
                ...online,
            },
        ],
    };
</script>

<Seo
    title="BioBrawl 2027: Online Biology Competition for Grades 6-12 | HelixEd"
    description="Team biology competition on Zoom for grades 6-12. Buzzer round Jan 16, live presentation round Jan 22-24, 2027. Over $2,500 in prizes. Register by Jan 9."
    path="/"
    jsonLd={eventJsonLd}
/>

{#if $currentEvent}
    <section class="text-hero">
        <div class="text-hero-inner">
            <h1>{$currentEvent.name}</h1>
            <p class="hero-lead">A team biology competition for grades 6 to 12. Online, on Zoom.</p>
            <p>Buzzer Round: Saturday, January 16</p>
            <p>Presentation Round: one 30-minute slot, January 22 to 24</p>
            <p>$10 per team, refunded when your team finishes both rounds. Over $2,500 in prizes.</p>
            {#if $currentEvent.registration?.isOpen}
                <strong class="hero-deadline">Register by January 9, 11:59 PM PT</strong>
                {#if $currentEvent.registration.link}
                    <a class="hero-btn" href={$currentEvent.registration.link}>Register your team</a>
                {/if}
                {#if $currentEvent.registration.interestForm}
                    <a class="hero-secondary-link" href={$currentEvent.registration.interestForm}>
                        No team yet? We'll match you with teammates
                    </a>
                {/if}
            {:else}
                <p class="hero-closed">Registration for {$currentEvent.name} is closed.</p>
            {/if}
        </div>
    </section>
{/if}

<section class="hero-section">
    <img
        src="/images/biobrawl-2.webp"
        alt="BioBrawl logo: a white stag with green antlers"
        loading="eager"
        decoding="async"
    />
</section>

{#if $currentEvent}
    {#if $currentEvent.live}
        <section class="bracket-section">
            <h2 class="section-title">{$currentEvent.name} is Live!</h2>
            <h3 class="section-subtitle">View The Competition Bracket</h3>
            <iframe 
                title="Elimination bracket"
                src={$currentEvent.results?.eliminationBracket} 
                class="bracket-iframe"
                loading="lazy"
            ></iframe>
        </section>
    {/if}

    <div class="main-content">
        <div class="content-primary">
            {#if $currentEvent.description?.trim()}
                <p class="about-text summary-text">{$currentEvent.description.trim()}</p>
            {/if}

            <h2 class="section-title">What your team does</h2>
            <h3 class="sub-title">1. Buzzer Round: Saturday, January 16, 8:00 AM to 5:00 PM PT</h3>
            <p class="about-text">
                Your team plays live buzzer matches against other teams, in the style of National Science Bowl. Up to 4 players compete in each match, and a 5th can sub in at the start of a half. Questions are multiple choice or short answer.
            </p>
            <p class="about-text">
                Topics: cell and molecular biology, genetics and evolution, ecology, human biology (anatomy, physiology, pathology, neuroscience, immunology), animals, and plants.
            </p>
            <h3 class="sub-title">2. Presentation Round: January 22 to 24</h3>
            <p class="about-text">
                Every team gets the same case on January 9, when registration closes, and has about two weeks to research it. Between January 17 and 21, you can sign up to meet one-on-one with a mentor for feedback. Then your team presents live to a panel of judges on Zoom in one 30-minute slot: up to 15 minutes of presentation, then about 5 minutes of Q&amp;A with the judges. Slot details will be shared after the January 9 registration deadline.
            </p>
            <p class="about-text">
                Every team is expected to do both rounds. Each round counts for half of your overall standing, and a team that skips a round can't win any awards.
            </p>

            <h2 class="section-title">Important Dates</h2>
            <ul class="dates-list">
                {#if scheduleItems.length}
                    {#each scheduleItems as item, index (item._key ?? index)}
                        <li>
                            <strong>{item.label}:</strong> {item.when}
                            {#if item.note?.trim()}
                                <span class="schedule-note">({item.note.trim()})</span>
                            {/if}
                        </li>
                    {/each}
                {:else}
                {#if !$currentEvent.registration?.isOpen}
                    <li><strong>Registration opens:</strong> {$currentEvent.registration?.opens}</li>
                {/if}
                {#if $currentEvent.rulesWorkshop?.date}
                    <li><strong>Rules Workshop:</strong> {$currentEvent.rulesWorkshop.date}</li>
                {/if}
                <li><strong>Registration deadline:</strong> {$currentEvent.registration?.closes}</li>
                <li><strong>Mock competition:</strong> {$currentEvent.mock?.date}</li>
                <li><strong>Competition:</strong> {$currentEvent.date}, {$currentEvent.time}</li>
                {/if}
            </ul>

            <h2 class="section-title">The details</h2>
            <div class="details-block">
                <h3 class="sub-title">Who can join</h3>
                <p class="about-text">Grades 6 to 12, in teams of 3 to 5. Your school can enter more than one team, and each student can be on one team. Middle school (grades 6 to 8) and high school (grades 9 to 12) teams win prizes separately. A team with any high school student counts as a high school team.</p>
            </div>
            <div class="details-block">
                <h3 class="sub-title">What you need</h3>
                <p class="about-text">For the Buzzer Round, each player joins Zoom on two devices: one to play on, and one camera showing you, your workspace and your screen.</p>
            </div>
            <div class="details-block">
                <h3 class="sub-title">Cost</h3>
                <p class="about-text">$10 per team. It's a commitment deposit, and you get it back in full when your team finishes both rounds.</p>
            </div>
            <div class="details-block">
                <h3 class="sub-title">Prizes</h3>
                <p class="about-text">Over $2,500 in prizes. In each division: 1st place $600, 2nd $400, 3rd $200, plus $50 for the top team in each round. There are also $20 awards for Most Creative, Most Innovative, Best Speaker, Best Q&amp;A and Defense, and Best Research and Use of Evidence. Every participant gets a certificate. A team must finish both rounds to win any award.</p>
            </div>
            <div class="details-block">
                <h3 class="sub-title">Optional prep</h3>
                <p class="about-text">Not required to compete: a rules workshop and mock competition on January 2, and a basic science research crash course on January 3. Times TBA.</p>
            </div>
            <div class="details-block">
                <h3 class="sub-title">No team yet?</h3>
                <p class="about-text">
                    Fill out the interest form and we'll match you with teammates. It's open to students from any school.
                    {#if $currentEvent.registration?.interestForm}
                        <a href={$currentEvent.registration.interestForm}>Interest form</a>
                    {/if}
                </p>
            </div>
            <div class="details-block">
                <h3 class="sub-title">Who runs BioBrawl</h3>
                <p class="about-text">
                    BioBrawl is run by <a href="https://helix-ed.org">HelixEd</a>, a 501(c)(3) nonprofit, and has run every year since 2024.
                    <a href="/results/2026">See past results</a>.
                    {#if $currentEvent.contact}
                        Questions? Email <a href="mailto:{$currentEvent.contact}">{$currentEvent.contact}</a>.
                    {/if}
                </p>
            </div>

            <a href={$currentEvent.rules} class="rules-link">
                <FileTextFill /> 
                Read the full Information Document
            </a>
        </div>

        <div class="content-sidebar">
            <div class="info-cards-row">
                <div class="info-card">
                    <h3 class="card-title">Who can register</h3>
                    <p class="card-text">Grades {$currentEvent.grades}</p>
                </div>
                <div class="info-card">
                    <h3 class="card-title">Team size</h3>
                    <p class="card-text">Teams of {$currentEvent.teamSize}</p>
                </div>
            </div>

            <div class="info-card">
                <h3 class="card-title">Where</h3>
                <p class="card-text">{$currentEvent.location}</p>
            </div>
        </div>
    </div>
{/if}

<style lang="scss">
    .hero-section {
        text-align: center;
        background-color: $background-color;
        
        img {
            width: 100%;
            height: auto;
            max-height: 45vh;
            object-fit: contain;
        }
    }

    .text-hero {
        padding: $spacing-2xl $spacing-lg $spacing-xl;
        text-align: center;
        background: linear-gradient(135deg, $background-light 0%, $background-color 100%);

        .text-hero-inner {
            max-width: 720px;
            margin: 0 auto;
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: $spacing-md;
        }

        h1 {
            font-size: $font-size-5xl;
            font-weight: 700;
            color: $primary;
            line-height: $line-height-tight;
            margin: 0;
        }

        p {
            margin: 0;
            color: $text-secondary;
            font-size: $font-size-lg;
            line-height: $line-height-normal;
        }

        .hero-lead {
            font-size: $font-size-xl;
            color: $text-color;
        }

        .hero-closed {
            font-weight: 700;
            color: $text-color;
        }

        .hero-deadline {
            color: $text-color;
        }

        .hero-btn {
            @include button-base;
            font-size: $font-size-xl;
            font-weight: 700;
            padding: $spacing-lg $spacing-2xl;
            border-radius: $radius-xl;
            min-width: 240px;
            max-width: 100%;
            box-sizing: border-box;
            background: linear-gradient(135deg, $primary, $primary-light);
            color: white;
            box-shadow: $shadow-lg;
            margin-top: $spacing-sm;

            &:hover {
                background: linear-gradient(135deg, $primary-dark, $primary);
                transform: translateY(-3px);
                box-shadow: $shadow-xl;
            }
        }

        .hero-secondary-link {
            font-weight: 600;
            color: $primary;
        }

        @media (max-width: $mobile-width) {
            padding: $spacing-xl $spacing-md $spacing-lg;

            h1 {
                font-size: $font-size-4xl;
            }

            .hero-lead {
                font-size: $font-size-lg;
            }

            p {
                font-size: $font-size-base;
            }

            .hero-btn {
                width: 100%;
                min-width: 0;
                padding: $spacing-lg $spacing-xl;
            }
        }
    }

    .bracket-section {
        max-width: $desktop-width;
        margin: $spacing-3xl auto;
        padding: 0 $spacing-lg;
        
        @media (max-width: $mobile-width) {
            margin: $spacing-2xl auto;
            padding: 0 $spacing-md;
        }
        
        .section-title {
            font-size: $font-size-3xl;
            font-weight: 700;
            margin-bottom: $spacing-md;
            color: $text-color;
        }
        
        .section-subtitle {
            font-size: $font-size-lg;
            color: $text-muted;
            margin-bottom: $spacing-xl;
        }
        
        .bracket-iframe {
            width: 100%;
            height: 80vh;
            min-height: 600px;
            border: 1px solid $border-color;
            border-radius: $radius-lg;
            box-shadow: $shadow-md;
            
            @media (max-width: $mobile-width) {
                height: 60vh;
                min-height: 400px;
            }
        }
    }

    .main-content {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: $spacing-3xl;
        max-width: $desktop-width;
        margin: $spacing-3xl auto;
        padding: 0 $spacing-lg;
        
        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
            gap: $spacing-2xl;
            margin: $spacing-2xl auto;
            padding: 0 $spacing-md;
        }
    }

    .content-primary {
        .section-title {
            font-size: $font-size-3xl;
            font-weight: 700;
            margin-bottom: $spacing-lg;
            color: $text-color;
            
            &:not(:first-child) {
                margin-top: $spacing-3xl;
            }
        }
        
        .rules-link {
            display: inline-flex;
            align-items: center;
            gap: $spacing-sm;
            padding: $spacing-md $spacing-lg;
            background: $primary-light;
            color: white;
            border-radius: $radius-lg;
            text-decoration: none;
            font-weight: 600;
            margin-bottom: $spacing-xl;
            transition: all 0.2s ease;
            
            &:hover {
                background: $primary;
                transform: translateY(-2px);
                box-shadow: $shadow-md;
                text-decoration: none;
            }
        }
        
        .dates-list {
            list-style: none;
            padding: 0;
            margin: $spacing-lg 0;
            
            li {
                padding: $spacing-md 0;
                border-bottom: 1px solid $border-light;
                font-size: $font-size-lg;
                
                &:last-child {
                    border-bottom: none;
                }
                
                strong {
                    color: $primary;
                    font-weight: 600;
                }
            }
        }
        
        .sub-title {
            font-size: $font-size-xl;
            font-weight: 700;
            color: $primary;
            margin: $spacing-xl 0 0;
        }

        .details-block {
            margin-top: $spacing-xl;

            .sub-title {
                margin-top: 0;
            }

            .about-text {
                margin-top: $spacing-sm;
            }
        }

        .rules-link {
            margin-top: $spacing-2xl;
        }

        .about-text {
            font-size: $font-size-lg;
            line-height: $line-height-relaxed;
            color: $text-secondary;
            margin-top: $spacing-lg;
        }

        .summary-text {
            white-space: pre-line;
            margin-top: 0;
        }

        .schedule-note {
            color: $text-color;
            font-weight: 600;
        }
    }

    .content-sidebar {
        display: flex;
        flex-direction: column;
        gap: $spacing-lg;
    }

    .info-cards-row {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: $spacing-lg;
        
        @media (max-width: $mobile-width) {
            grid-template-columns: 1fr;
        }
    }

    .info-card {
        background: white;
        border-radius: $radius-xl;
        padding: $spacing-xl;
        box-shadow: $shadow-md;
        text-align: center;
        border: 1px solid $border-light;
        transition: all 0.3s ease;
        
        &:hover {
            transform: translateY(-4px);
            box-shadow: $shadow-xl;
        }
        
        .card-title {
            font-size: $font-size-xl;
            font-weight: 700;
            margin-bottom: $spacing-md;
            color: $primary;
        }
        
        .card-text {
            font-size: $font-size-lg;
            color: $text-secondary;
            margin: 0;
        }
    }

    @media (max-width: $mobile-width) {
        .content-primary {
            .section-title {
                font-size: $font-size-2xl;
                
                &:not(:first-child) {
                    margin-top: $spacing-2xl;
                }
            }
            
            .about-text {
                font-size: $font-size-base;
            }
        }
    }
</style>

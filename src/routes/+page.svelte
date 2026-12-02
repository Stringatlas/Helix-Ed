<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import Seo from "$lib/components/Seo.svelte";
    // 2027 dark redesign sections (UI-REDESIGN-PLAN.md Phase 2B).
    import Hero from "$lib/components/home/Hero.svelte";
    import LiveBracket from "$lib/components/home/LiveBracket.svelte";
    import WhyBioBrawl from "$lib/components/home/WhyBioBrawl.svelte";
    import FounderQuotes from "$lib/components/home/FounderQuotes.svelte";
    import HowItWorks from "$lib/components/home/HowItWorks.svelte";
    import KeyDates from "$lib/components/home/KeyDates.svelte";
    import Workshops from "$lib/components/home/Workshops.svelte";
    import Details from "$lib/components/home/Details.svelte";
    import PastResults from "$lib/components/home/PastResults.svelte";
    import Organizers from "$lib/components/home/Organizers.svelte";
    import FinalCta from "$lib/components/home/FinalCta.svelte";

    import type { PageData } from "./$types";
    export let data: PageData;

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

<div class="page">
    <Hero />
    {#if $currentEvent?.live}
        <LiveBracket />
    {/if}
    <WhyBioBrawl />
    <FounderQuotes />
    <HowItWorks />
    <KeyDates />
    <Workshops />
    {#if $currentEvent}
        <Details />
    {/if}
    <PastResults archives={data.archives} />
    <Organizers />
    <FinalCta />
</div>

<style lang="scss">
    .page {
        background: $dk-page-bg;
        color: $dk-body;
        overflow-x: clip;
    }
</style>

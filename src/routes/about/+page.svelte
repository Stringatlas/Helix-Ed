<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import Seo from "$lib/components/Seo.svelte";
    // 2027 dark redesign sections (UI-REDESIGN-PLAN.md Phase 2B).
    import Hero from "$lib/components/home/Hero.svelte";
    import LiveBracket from "$lib/components/home/LiveBracket.svelte";
    import SchoolsSection from "$lib/components/home/SchoolsSection.svelte";
    import WhyBioBrawl from "$lib/components/home/WhyBioBrawl.svelte";
    import FounderQuotes from "$lib/components/home/FounderQuotes.svelte";
    import HowItWorks from "$lib/components/home/HowItWorks.svelte";
    import Workshops from "$lib/components/home/Workshops.svelte";
    import Organizers from "$lib/components/home/Organizers.svelte";
    import Team from "$lib/components/home/Team.svelte";
    import FinalCta from "$lib/components/home/FinalCta.svelte";

    export let data: { team: import("$lib/server/team").TeamGroup[] };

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
    title="About BioBrawl: Our Story, Workshops and Team | HelixEd"
    description="Why university students built BioBrawl, the skills it teaches, the optional prep workshops, the schools that take part and the team behind it."
    path="/about"
    jsonLd={eventJsonLd}
/>

<div class="page">
    <Hero />
    {#if $currentEvent?.live}
        <LiveBracket />
    {/if}
    <WhyBioBrawl />
    <SchoolsSection />
    <FounderQuotes />
    <HowItWorks />
    <Workshops />
    <Organizers />
    <Team groups={data.team} />
    <FinalCta />
</div>

<style lang="scss">
    .page {
        background: $dk-page-bg;
        color: $dk-body;
        overflow-x: clip;
    }
</style>

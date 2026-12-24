<script lang="ts">
    import MissionSection from "$lib/components/about/MissionSection.svelte";
    import OurStory from "$lib/components/about/OurStory.svelte";
    import Partnership from "$lib/components/about/Partnership.svelte";
    import TeamSection from "$lib/components/about/TeamSection.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import { onMount } from "svelte";
    import { seedInstructors } from "$lib/stores/stores";
    import type { PageData } from "./$types";

    export let data: PageData;

    onMount(() => seedInstructors(data.instructors));
</script>

<Seo title="About Us: Mission, Story and Team | HelixEd" description="Learn about HelixEd's mission to bring academic excellence to every student through university-led education." />

<main>
    <h1 class="sr-only">About HelixEd</h1>
    <OurStory />
    <TeamSection instructors={data.instructors} />
    <MissionSection />
    <Partnership />
</main>

<style lang="scss">
    main {
        background: $surface;
    }
    .sr-only {
        position: absolute;
        width: 1px;
        height: 1px;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
    }
</style>

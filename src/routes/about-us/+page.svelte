<script lang="ts">
    import MissionSection from "$lib/components/about/MissionSection.svelte";
    import OurStory from "$lib/components/about/OurStory.svelte";
    import Partnership from "$lib/components/about/Partnership.svelte";
    import TeamSection from "$lib/components/about/TeamSection.svelte";
</script>

<main>
    <h1 class="sr-only">About HelixEd</h1>
    <OurStory />
    <TeamSection />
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

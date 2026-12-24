<script lang="ts">
    // HelixEd home, 2026 redesign (UI-REDESIGN-PLAN.md Phase 2A).
    import BlastocystHero from "$lib/components/home/BlastocystHero.svelte";
    import BioBrawlPromo from "$lib/components/home/BioBrawlPromo.svelte";
    import ProgramCards from "$lib/components/home/ProgramCards.svelte";
    import CourseGrid from "$lib/components/home/CourseGrid.svelte";
    import WhyHelixEd from "$lib/components/home/WhyHelixEd.svelte";
    import InterestSignup from "$lib/components/home/InterestSignup.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import { page } from "$app/stores";
</script>

<Seo
    title="Helix-Ed | University-Led Education for Academic Success"
    description="Affordable, high-level education from university students for middle and high school students in science, math, and more!"
/>

<div class="home">
    <BlastocystHero />
    <BioBrawlPromo />
    <ProgramCards />
    <CourseGrid featuredSubjects={$page.data.uiCopy?.featuredSubjects ?? []} />
    <WhyHelixEd />
    <InterestSignup />
</div>

<style lang="scss">
    .home {
        background: $surface;
        color: $ink;
        // The page reads as one sheet; the footer follows directly.
        overflow-x: clip;
    }
</style>

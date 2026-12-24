<script lang="ts">
    // HelixEd home, 2026 redesign (UI-REDESIGN-PLAN.md Phase 2A).
    import BlastocystHero from "$lib/components/home/BlastocystHero.svelte";
    import BioBrawlPromo from "$lib/components/home/BioBrawlPromo.svelte";
    import ProgramCards from "$lib/components/home/ProgramCards.svelte";
    import CourseGrid from "$lib/components/home/CourseGrid.svelte";
    import WhyHelixEd from "$lib/components/home/WhyHelixEd.svelte";
    import InterestSignup from "$lib/components/home/InterestSignup.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import JsonLd from "$lib/components/JsonLd.svelte";
    import { page } from "$app/stores";
</script>

<Seo
    title="HelixEd: Online Summer Science Courses for Grades 6–12"
    description="Online summer courses in biology, chemistry, physics and economics for grades 6–12, taught by university students, plus the BioBrawl biology competition."
/>
<!-- The site name Google shows above the result. -->
<JsonLd data={{
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "HelixEd",
    alternateName: "Helix-Ed",
    url: "https://helix-ed.org/",
}} />

<div class="home">
    <BlastocystHero featuredSubjects={$page.data.uiCopy?.featuredSubjects ?? []} />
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

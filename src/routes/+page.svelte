<script lang="ts">
    // HelixEd home, 2026 redesign (UI-REDESIGN-PLAN.md Phase 2A).
    import KaryotypeHero from "$lib/components/home/KaryotypeHero.svelte";
    import BioBrawlPromo from "$lib/components/home/BioBrawlPromo.svelte";
    import ProgramCards from "$lib/components/home/ProgramCards.svelte";
    import CourseGrid from "$lib/components/home/CourseGrid.svelte";
    import WhyHelixEd from "$lib/components/home/WhyHelixEd.svelte";
    import InterestSignup from "$lib/components/home/InterestSignup.svelte";
    import Seo from "$lib/components/Seo.svelte";
    import StickyStack from "$lib/components/StickyStack.svelte";
    import { page } from "$app/stores";
</script>

<Seo
    title="Helix-Ed | University-Led Education for Academic Success"
    description="Affordable, high-level education from university students for middle and high school students in science, math, and more!"
/>

<div class="home">
    <!-- The hero holds still while the BioBrawl promo slides over it, then the
         promo holds still while the program cards slide over it. -->
    <StickyStack offset={0}>
        <KaryotypeHero slot="under" />
        <StickyStack slot="over">
            <BioBrawlPromo slot="under" />
            <ProgramCards slot="over" />
        </StickyStack>
    </StickyStack>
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

<script lang="ts">
    import RecruitingHero from "$lib/components/recruiting/RecruitingHero.svelte";
    import OpenPositions from "$lib/components/recruiting/OpenPositions.svelte";
    import WhyJoin from "$lib/components/recruiting/WhyJoin.svelte";
    import ApplyBand from "$lib/components/recruiting/ApplyBand.svelte";

    const applyUrl = "https://tinyurl.com/HelixEd-Application";
    import Seo from "$lib/components/Seo.svelte";
</script>

<Seo title="Join Our Team: Instructor and TA Roles | HelixEd" description="Join HelixEd's team — we're seeking passionate instructors, TAs, social media managers, and moderators." />

<RecruitingHero {applyUrl} />
<OpenPositions />
<WhyJoin />
<ApplyBand {applyUrl} />

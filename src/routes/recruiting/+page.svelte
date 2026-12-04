<script lang="ts">
    import RecruitingHero from "$lib/components/recruiting/RecruitingHero.svelte";
    import OpenPositions from "$lib/components/recruiting/OpenPositions.svelte";
    import WhyJoin from "$lib/components/recruiting/WhyJoin.svelte";
    import ApplyBand from "$lib/components/recruiting/ApplyBand.svelte";

    const applyUrl = "https://tinyurl.com/HelixEd-Application";
</script>

<RecruitingHero {applyUrl} />
<OpenPositions />
<WhyJoin />
<ApplyBand {applyUrl} />

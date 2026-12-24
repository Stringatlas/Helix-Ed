<!--
    Picks the icon for a subject name (case-insensitive). Unknown subjects fall
    back to SummerCourses. Props are passed straight through to the icon.

    Props
      subject   subject name, e.g. "Math"
      size      px, default 24
      animated  idle motion on/off, default false
      delay     seconds, passed through to the icon
-->
<script lang="ts">
    import SubjectMath from "./SubjectMath.svelte";
    import SubjectPhysics from "./SubjectPhysics.svelte";
    import SubjectChemistry from "./SubjectChemistry.svelte";
    import SubjectBiology from "./SubjectBiology.svelte";
    import SubjectEconomics from "./SubjectEconomics.svelte";
    import SubjectComputerScience from "./SubjectComputerScience.svelte";
    import SummerCourses from "./SummerCourses.svelte";

    export let subject: string;
    export let size = 24;
    export let animated = false;
    export let delay = 0;

    const bySubject: Record<string, typeof SummerCourses> = {
        math: SubjectMath,
        physics: SubjectPhysics,
        chemistry: SubjectChemistry,
        biology: SubjectBiology,
        economics: SubjectEconomics,
        "computer science": SubjectComputerScience,
    };

    $: component = bySubject[subject.toLowerCase().trim()] ?? SummerCourses;
</script>

<svelte:component this={component} {size} {animated} {delay} />

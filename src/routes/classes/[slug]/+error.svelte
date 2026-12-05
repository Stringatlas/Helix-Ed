<script lang="ts">
    import { page } from "$app/stores";
    import Seo from "$lib/components/Seo.svelte";
    import StatePanel from "$lib/components/course/StatePanel.svelte";
</script>

<Seo
    title="Course Not Found | Helix-Ed"
    description="Sorry, we couldn't find that course at Helix-Ed."
    noindex
/>

<StatePanel>
    Course not found
    <svelte:fragment slot="body">
        Sorry, we couldn't find a course with the identifier: <strong>{$page.params.slug}</strong>
    </svelte:fragment>
    <svelte:fragment slot="actions">
        <a class="primary" href="/enroll">View all courses <span class="arrow">→</span></a>
        <a class="ghost" href="/contact">Contact us</a>
    </svelte:fragment>
</StatePanel>

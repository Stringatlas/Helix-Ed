<script lang="ts">
    import { goto } from "$app/navigation";
    import { browser } from "$app/environment";
    import { client } from "$lib/stores/sanityClient";
    import { featuredSubjects } from "$lib/stores/stores";
    import { page } from "$app/stores";
    import { capitalizeFirstLetter } from "$lib/util";
    import SubjectIcon from "$lib/components/icons/SubjectIcon.svelte";
    import StatePanel from "$lib/components/course/StatePanel.svelte";
    import { tintFor } from "$lib/components/course/subjectTints";

    let subject: string | undefined;
    let notFound = false;

    $: subject = $page.params.slug;

    // Client only: goto() cannot run during SSR.
    async function lookup(subj: string) {
        notFound = false;
        try {
            // GROQ: find a featured course for this subject
            const query = `*[_type == 'course' && featured == true && lower(subject) == lower($subject)][0]{ slug }`;
            const course = await client.fetch(query, { subject: subj });
            if (subject !== subj) return; // navigated away meanwhile
            if (course && course.slug && course.slug.current) {
                goto(`/classes/${course.slug.current}`);
            } else {
                notFound = true;
            }
        } catch (e) {
            if (subject === subj) notFound = true;
        }
    }

    $: if (browser && subject) lookup(subject);
</script>

{#if notFound}
    <StatePanel>
        We currently do not offer classes for <span class="subject">{subject}</span>
        <svelte:fragment slot="body">
            Here is what we teach right now. New subjects are added when an instructor volunteers to teach one.
        </svelte:fragment>
        <svelte:fragment slot="actions">
            <a class="primary" href="/enroll">View all courses <span class="arrow">→</span></a>
            <a class="ghost" href="/contact">Contact us</a>
        </svelte:fragment>
        <svelte:fragment slot="extra">
            {#if $featuredSubjects.length}
                <div class="grid">
                    {#each $featuredSubjects as s (s)}
                        {@const t = tintFor(s)}
                        <a class="tile" href={`/subjects/${s.toLowerCase()}`}>
                            <span class="icon" style="background: {t.bg}; color: {t.fg}">
                                <SubjectIcon subject={s} size={32} />
                            </span>
                            <strong>{capitalizeFirstLetter(s)}</strong>
                        </a>
                    {/each}
                </div>
            {/if}
        </svelte:fragment>
    </StatePanel>
{:else}
    <StatePanel busy>
        Finding {subject ?? "your"} classes
        <svelte:fragment slot="body">Taking you to the course page.</svelte:fragment>
    </StatePanel>
{/if}

<style lang="scss">
    .subject {
        color: #00a000;
        overflow-wrap: anywhere;
    }
    .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(220px, 100%), 1fr));
        gap: 14px;
        margin-top: 40px;
        text-align: left;
    }
    .tile {
        @include card(20px);
        @include lift;
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 18px 20px;
        text-decoration: none;
        color: $ink;
        &:focus-visible {
            outline: 3px solid $green-text;
            outline-offset: 3px;
        }
        strong {
            font-size: 17px;
        }
    }
    .icon {
        width: 48px;
        height: 48px;
        border-radius: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }
</style>

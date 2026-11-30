<script lang="ts">
    import FaqCard from "$lib/components/FaqCard.svelte";
    import type { PageData } from "./$types";
    import Seo from "$lib/components/Seo.svelte";
    export let data: PageData;
</script>

<Seo
    title="BioBrawl FAQ: Format, Fee, Prizes and Teams | HelixEd"
    description="Answers about BioBrawl 2027: fully online, teams of 3-5, $10 refundable deposit, prizes, topics, the presentation round, AI rules and finding teammates."
    path="/faq"
/>

<section class="faq-section">
    <h1 class="faq-title">Frequently Asked Questions</h1>
    <div class="faq-list">
        {#if data.unavailable}
            <p>FAQs are temporarily unavailable. Contact <a href="mailto:helixed.org@gmail.com">helixed.org@gmail.com</a> with questions.</p>
        {/if}
        {#each data.faqs as faq}
            <FaqCard question={faq.question} answer={faq.answer} />
        {/each}
    </div>
</section>

<style lang="scss">
    .faq-section {
        max-width: 900px;
        margin: $spacing-3xl auto;
        padding: 0 $spacing-lg;
        
        @media (max-width: $mobile-width) {
            margin: $spacing-2xl auto;
            padding: 0 $spacing-md;
        }
    }
    
    .faq-title {
        font-size: $font-size-4xl;
        font-weight: 700;
        margin-bottom: $spacing-3xl;
        text-align: center;
        color: $primary;
        
        @media (max-width: $mobile-width) {
            font-size: $font-size-3xl;
            margin-bottom: $spacing-2xl;
        }
    }
    
    .faq-list {
        display: flex;
        flex-direction: column;
        gap: $spacing-sm;
    }
</style>
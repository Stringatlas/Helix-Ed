<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";

    const instagram = "https://www.instagram.com/realhelixed";
    const linkedin = "https://www.linkedin.com/company/102697298/";
    const facebook = "https://www.facebook.com/profile.php?id=61563365050376";

    // Newest year that has a results archive, so the link never points at a missing page.
    export let latestResultsYear: string | null = null;

    const currentYear = new Date().getFullYear();

    $: contactEmail = $currentEvent?.contact?.trim() || "helixed.org@gmail.com";
</script>

<footer>
    <div class="top">
        <div class="brand">
            <p class="name">BioBrawl</p>
            <p class="blurb">An online biology competition for grades 6–12, run by HelixEd.</p>
        </div>
        <nav class="columns" aria-label="Footer">
            <div class="col">
                <h2>BioBrawl</h2>
                <a href="/">Home</a>
                <a href="/about">What is BioBrawl</a>
                {#if $currentEvent?.rules}
                    <a href={$currentEvent.rules} rel="noopener noreferrer" target="_blank">Information document</a>
                {/if}
                <a href="/biology-case-competition">Biology case competition</a>
                <a href="/practice">Practice questions</a>
                <a href="/faq">FAQ</a>
                <a href="/live">Live results</a>
                {#if latestResultsYear}
                    <a href="/results/{latestResultsYear}">Past competitions</a>
                {/if}
            </div>
            <div class="col">
                <h2>HelixEd</h2>
                <a href="https://helix-ed.org">helix-ed.org</a>
                <a href="https://helix-ed.org/#courses">Summer courses</a>
                <a href="https://helix-ed.org/about-us">About us</a>
                <a href="https://helix-ed.org/contact">Contact</a>
            </div>
            <div class="col">
                <h2>Follow</h2>
                <a href={instagram} rel="noopener noreferrer" target="_blank">Instagram</a>
                <a href={linkedin} rel="noopener noreferrer" target="_blank">LinkedIn</a>
                <a href={facebook} rel="noopener noreferrer" target="_blank">Facebook</a>
            </div>
        </nav>
    </div>
    <p class="bottom">
        <span>Contact: <a href="mailto:{contactEmail}">{contactEmail}</a></span>
        <span>&copy; {currentYear} HelixEd</span>
        <span>Website by <a href="https://github.com/Stringatlas" rel="noopener noreferrer" target="_blank">Kevin Zhang</a></span>
        <a href="https://helix-ed.org/privacy-policy" rel="noopener noreferrer" target="_blank">Privacy Policy</a>
        <a href="https://helix-ed.org/attributions" rel="noopener noreferrer" target="_blank">Attributions</a>
    </p>
</footer>

<style lang="scss">
    footer {
        box-sizing: border-box;
        background: #021007;
        border-top: 1px solid $dk-card-border;
        color: $dk-muted;
        padding: 48px 32px;

        @media (max-width: $mobile-width) {
            padding: 40px 20px;
        }
    }

    .top,
    .bottom {
        max-width: var(--content-max, 1200px);
        margin-left: auto;
        margin-right: auto;
    }

    .top {
        display: flex;
        flex-wrap: wrap;
        gap: 32px;
        justify-content: space-between;
        align-items: flex-start;
    }

    .brand {
        max-width: 360px;
    }

    .name {
        margin: 0 0 8px;
        font-size: 20px;
        font-weight: 800;
        color: $dk-text;
    }

    .blurb {
        margin: 0;
        font-size: 14px;
        line-height: 1.6;
    }

    .columns {
        display: flex;
        flex-wrap: wrap;
        gap: 48px;
        font-size: 14px;
        line-height: 2;

        @media (max-width: $mobile-width) {
            gap: 28px 36px;
        }
    }

    .col {
        display: flex;
        flex-direction: column;

        h2 {
            margin: 0;
            font-size: 14px;
            font-weight: 700;
            line-height: 2;
            color: $dk-text;
        }
    }

    a {
        color: $dk-muted;
        text-decoration: none;

        &:hover {
            color: $dk-accent;
            text-decoration: underline;
        }

        &:focus-visible {
            outline: 2px solid $dk-accent;
            outline-offset: 2px;
            border-radius: 2px;
        }
    }

    .bottom {
        display: flex;
        flex-wrap: wrap;
        gap: 4px 20px;
        margin-top: 32px;
        margin-bottom: 0;
        padding-top: 20px;
        border-top: 1px solid $dk-band-border;
        font-size: 13px;
        line-height: 1.8;
        color: $dk-muted;
    }
</style>

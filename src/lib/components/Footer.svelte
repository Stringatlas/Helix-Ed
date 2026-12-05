<script lang="ts">
    import { currentEvent } from "$lib/stores/stores";
    import instaIcon from "$lib/icons/instagram.png";
    import fbIcon from "$lib/icons/facebook.png";
    import linkedIcon from "$lib/icons/linkedin.png";

    const instagram = "https://www.instagram.com/realhelixed";
    const linkedin = "https://www.linkedin.com/company/102697298/";
    const facebook = "https://www.facebook.com/profile.php?id=61563365050376";

    // Newest year that has a results archive, so the link never points at a missing page.
    export let latestResultsYear: string | null = null;

    const currentYear = new Date().getFullYear();

    $: contactEmail = $currentEvent?.contact?.trim() || "helixed.org@gmail.com";
</script>

<footer>
    <div class="social">
        <hr />
        <a href={linkedin} rel="noopener noreferrer" target="_blank">
            <img src={linkedIcon} alt="LinkedIn" loading="lazy" width="40" height="40" />
        </a>
        <a href={instagram} rel="noopener noreferrer" target="_blank">
            <img src={instaIcon} alt="Instagram" loading="lazy" width="40" height="40" />
        </a>
        <a href={facebook} rel="noopener noreferrer" target="_blank">
            <img src={fbIcon} alt="Facebook" loading="lazy" width="40" height="40" />
        </a>
        <hr />
    </div>

    <nav class="links" aria-label="Footer">
        <a href="/register">Register</a>
        {#if $currentEvent?.rules}
            <a href={$currentEvent.rules} rel="noopener noreferrer" target="_blank">Information document</a>
        {/if}
        <a href="/faq">FAQ</a>
        <a href="/live">Live results</a>
        {#if latestResultsYear}
            <a href="/results/{latestResultsYear}">Past competitions</a>
        {/if}
        <a href="https://helix-ed.org">helix-ed.org</a>
        <a href="https://helix-ed.org/#courses">Summer courses</a>
    </nav>

    <p>BioBrawl Biology Bowl · an online biology competition for grades 6–12, run by HelixEd</p>
    <p>Contact: <a href="mailto:{contactEmail}">{contactEmail}</a></p>
    <p>&copy; {currentYear} HelixEd. All rights reserved. Website by <a href="https://github.com/Stringatlas">Kevin Zhang</a></p>
</footer>

<style lang="scss">
    footer {
        background: #021007;
        color: $dk-muted;
        padding: 32px 20px;
        text-align: center;
        border-top: 1px solid $dk-card-border;

        p {
            margin: 0 0 8px;
            font-size: 14px;
            line-height: 1.7;

            &:last-child {
                margin-bottom: 0;
            }
        }

        a {
            color: $dk-muted;
            text-decoration: none;
            transition: color 0.2s ease;

            &:hover {
                color: $dk-accent;
                text-decoration: underline;
            }

            &:focus-visible {
                outline: 2px solid $dk-accent;
                outline-offset: 3px;
                border-radius: 4px;
            }
        }
    }

    .social {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 16px;
        margin-bottom: 20px;

        img {
            display: block;
            width: 40px;
            height: 40px;
            // source PNGs are dark; flip to light
            filter: invert(1) opacity(0.8);
            transition: filter 0.2s ease;
        }

        a:hover img {
            filter: invert(1);
        }

        hr {
            flex: 1;
            max-width: 300px;
            height: 1px;
            margin: 0;
            border: none;
            background: rgba(0, 224, 0, 0.3);
        }
    }

    .links {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        gap: 8px 18px;
        margin: 0 0 12px;
        font-size: 14px;
    }
</style>

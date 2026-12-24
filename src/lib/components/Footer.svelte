<script lang="ts">
    import { onMount } from "svelte";
    import { resolveBioBrawlLink } from "$lib/util";

    let bioBrawlLink = "https://biobrawl.helix-ed.org";
    onMount(() => {
        bioBrawlLink = resolveBioBrawlLink(bioBrawlLink);
    });

    const instagram = "https://www.instagram.com/realhelixed";
    const linkedin = "https://www.linkedin.com/company/102697298/";
    const facebook = "https://www.facebook.com/profile.php?id=61563365050376";

    const currentYear = new Date().getFullYear();

    // Obfuscated email to prevent spam bots
    const emailUser = "helixed.org";
    const emailDomain = "gmail.com";

    // Construct email on client-side to avoid plain text in HTML
    function revealEmail() {
        window.location.href = `mailto:${emailUser}@${emailDomain}`;
    }
</script>

<footer>
    <div class="top">
        <div class="brand">
            <a class="logo" href="/"><img src="/logo.webp" alt="HelixEd" width="480" height="150" /></a>
            <p class="blurb">
                Empowering future scientists in grades 6–12.
            </p>
        </div>
        <div class="columns">
            <div class="col">
                <h2>Programs</h2>
                <a href="/#courses">Summer courses</a>
                <a href="/enroll">Enroll</a>
                <a href={bioBrawlLink}>BioBrawl ↗</a>
            </div>
            <div class="col">
                <h2>HelixEd</h2>
                <a href="/about-us">About us</a>
                <a href="/contact">Contact</a>
                <a href="/recruiting">Recruiting</a>
            </div>
            <div class="col">
                <h2>Follow</h2>
                <a href={instagram}>Instagram</a>
                <a href={linkedin}>LinkedIn</a>
                <a href={facebook}>Facebook</a>
            </div>
        </div>
    </div>
    <p class="bottom">
        Contact: <button class="email-link" on:click={revealEmail} type="button">helixed.org@gmail.com</button>
        <span class="sep">·</span> &copy; {currentYear} HelixEd
        <span class="sep">·</span> Website by <a href="https://github.com/Stringatlas">Kevin Zhang</a>
        <span class="sep">·</span> <a href="/privacy-policy">Privacy Policy</a>
        <span class="sep">·</span> <a href="/attributions">Attributions</a>
    </p>
</footer>

<style lang="scss">
    footer {
        box-sizing: border-box;
        background: #cfe3c9;
        border-top: 1px solid $border-nav;
        color: $ink-soft;
        padding: 48px $section-x;

        @media (max-width: $mobile-width) {
            padding: 40px 20px;
        }
    }

    .top,
    .bottom {
        max-width: var(--content-max);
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

    .logo {
        display: inline-block;
        margin-bottom: 10px;

        img {
            display: block;
            height: 40px;
            width: auto;
        }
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
            color: $ink;
        }
    }

    a {
        color: $ink-soft;
        text-decoration: none;

        &:hover {
            color: $green-text;
            text-decoration: underline;
        }

        &:focus-visible {
            outline: 2px solid $green-text;
            outline-offset: 2px;
            border-radius: 2px;
        }
    }

    .bottom {
        margin-top: 32px;
        margin-bottom: 0;
        padding-top: 20px;
        border-top: 1px solid $border-nav;
        font-size: 13px;
        line-height: 1.8;
        color: $ink-muted;

        a,
        .email-link {
            color: $ink-muted;

            &:hover {
                color: $green-text;
            }
        }
    }

    .sep {
        margin: 0 2px;
    }

    .email-link {
        background: none;
        border: none;
        padding: 0;
        font: inherit;
        text-decoration: underline;
        cursor: pointer;

        &:hover {
            color: $green-text;
        }

        &:focus-visible {
            outline: 2px solid $green-text;
            outline-offset: 2px;
        }
    }
</style>

<script lang="ts">
    import { onMount } from "svelte";
    import { capitalizeFirstLetter, resolveBioBrawlLink } from "$lib/util";
    import { subjectPath } from "$lib/courseSubjects";

    export let featuredSubjects: string[] = [];

    let bioBrawlLink = "https://biobrawl.helix-ed.org";

    let isDropdownOpen = false;
    let mobileMenuOpen = false;
    let navHidden = false;
    let dropdownEl: HTMLElement;
    let navEl: HTMLElement;

    function toggleDropdown() {
        isDropdownOpen = !isDropdownOpen;
    }

    function closeDropdown() {
        isDropdownOpen = false;
    }

    function toggleMobileMenu() {
        mobileMenuOpen = !mobileMenuOpen;
        if (!mobileMenuOpen) closeDropdown();
    }

    function closeAll() {
        isDropdownOpen = false;
        mobileMenuOpen = false;
    }

    function onKeydown(e: KeyboardEvent) {
        if (e.key === "Escape" && (isDropdownOpen || mobileMenuOpen)) {
            closeAll();
        }
    }

    function onDocumentClick(e: MouseEvent) {
        if (isDropdownOpen && dropdownEl && !dropdownEl.contains(e.target as Node)) {
            closeDropdown();
        }
    }

    onMount(() => {
        bioBrawlLink = resolveBioBrawlLink(bioBrawlLink);

        let lastY = window.scrollY || 0;
        const onScroll = () => {
            const y = window.scrollY || 0;
            const hide = y > 120 && y > lastY + 4;
            const show = y < lastY - 4 || y <= 120;
            if (hide && !navHidden && !mobileMenuOpen && !navEl?.contains(document.activeElement)) {
                navHidden = true;
                closeDropdown();
            } else if (show && navHidden) {
                navHidden = false;
            }
            if (Math.abs(y - lastY) > 4) lastY = y;
        };
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    });
</script>

<svelte:window on:keydown={onKeydown} on:click={onDocumentClick} />

<nav class:hidden={navHidden} bind:this={navEl} on:focusin={() => (navHidden = false)}>
    <div class="bar">
        <a class="logo" href="/"><img src="/logo.webp" alt="HelixEd logo" width="480" height="150" /></a>

        <button
            class="hamburger"
            type="button"
            aria-label="Toggle menu"
            aria-expanded={mobileMenuOpen}
            aria-controls="nav-links"
            on:click={toggleMobileMenu}
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path
                    fill-rule="evenodd"
                    d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
                />
            </svg>
        </button>

        <div id="nav-links" class="nav-links" class:active={mobileMenuOpen}>
            <div class="dropdown" bind:this={dropdownEl}>
                <a href="/#courses" on:click={closeAll}>Summer courses</a>
                {#if featuredSubjects.length > 0}
                    <button
                        class="chevron"
                        type="button"
                        aria-label="Show subjects"
                        aria-expanded={isDropdownOpen}
                        aria-controls="subject-menu"
                        on:click={toggleDropdown}
                    >
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M2 4.5l4 4 4-4" />
                        </svg>
                    </button>
                    <ul id="subject-menu" class="dropdown-menu" class:active={isDropdownOpen}>
                        {#each featuredSubjects as subject}
                            <li><a href={subjectPath(subject)} on:click={closeAll}>{capitalizeFirstLetter(subject)}</a></li>
                        {/each}
                    </ul>
                {/if}
            </div>
            <a href={bioBrawlLink} on:click={closeAll}>BioBrawl</a>
            <a href="/about-us" on:click={closeAll}>About us</a>
            <a href="/contact" on:click={closeAll}>Contact</a>
            <a href="/recruiting" on:click={closeAll}>Recruiting</a>
            <a href="/enroll" class="enroll" on:click={closeAll}>Enroll</a>
        </div>
    </div>
</nav>

<style lang="scss">
    nav {
        box-sizing: border-box;
        height: $nav-height;
        background: $surface-nav;
        backdrop-filter: blur(10px);
        -webkit-backdrop-filter: blur(10px);
        border-bottom: 1px solid $border-nav;
        padding: 0 4%;
        transition: transform 0.3s ease;

        &.hidden {
            transform: translateY(-100%);
        }

        @media (max-width: $mobile-width) {
            padding: 0 20px;
        }
    }

    .bar {
        max-width: var(--wide-max);
        height: 100%;
        margin: 0 auto;
        display: flex;
        align-items: center;
        gap: 28px;
    }

    .logo {
        display: flex;
        margin-right: auto;

        img {
            height: 38px;
            width: auto;
            display: block;
        }
    }

    .nav-links {
        display: flex;
        align-items: center;
        gap: 24px;
        font-size: 15px;
        font-weight: 600;

        a {
            color: $ink;
            text-decoration: none;
            transition: color 0.2s ease;

            &:hover {
                color: $green-text;
            }

            &:focus-visible {
                outline: 2px solid $green-text;
                outline-offset: 3px;
                border-radius: 4px;
            }
        }

        a.enroll {
            @include cta;
        }
    }

    .dropdown {
        position: relative;
        display: flex;
        align-items: center;
        gap: 4px;
    }

    .chevron {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        padding: 4px;
        border: none;
        background: none;
        color: $ink;
        cursor: pointer;
        border-radius: 6px;

        svg {
            transition: transform 0.2s ease;
        }

        &[aria-expanded="true"] svg {
            transform: rotate(180deg);
        }

        &:focus-visible {
            outline: 2px solid $green-text;
        }
    }

    .dropdown-menu {
        position: absolute;
        top: 100%;
        left: 0;
        margin: 8px 0 0;
        padding: 8px 0;
        min-width: 180px;
        list-style: none;
        background: #fff;
        border: 1px solid $border-soft;
        border-radius: 14px;
        box-shadow: 0 12px 30px rgba(4, 33, 12, 0.12);
        opacity: 0;
        visibility: hidden;
        transform: translateY(-4px);
        transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;

        &.active {
            opacity: 1;
            visibility: visible;
            transform: none;
        }

        li a {
            display: block;
            padding: 10px 20px;

            &:hover {
                background: $surface-tint;
            }
        }
    }

    .hamburger {
        display: none;
        @include invisible-button;
        color: $ink;
        line-height: 0;
        cursor: pointer;

        &:focus-visible {
            outline: 2px solid $green-text;
            border-radius: 6px;
        }
    }

    @media (max-width: $mobile-width) {
        .hamburger {
            display: inline-flex;
        }

        .nav-links {
            display: none;

            &.active {
                display: flex;
                flex-direction: column;
                align-items: stretch;
                gap: 16px;
                position: absolute;
                top: 100%;
                left: 0;
                right: 0;
                padding: 20px;
                background: $surface-nav;
                backdrop-filter: blur(10px);
                -webkit-backdrop-filter: blur(10px);
                border-bottom: 1px solid $border-nav;
                font-size: 17px;
                max-height: calc(100svh - $nav-height);
                overflow-y: auto;
            }

            a.enroll {
                align-self: flex-start;
            }
        }

        .dropdown {
            flex-wrap: wrap;
        }

        .dropdown-menu {
            position: static;
            flex-basis: 100%;
            display: none;
            margin: 8px 0 0;
            box-shadow: none;
            opacity: 1;
            visibility: visible;
            transform: none;

            &.active {
                display: block;
            }
        }
    }
</style>

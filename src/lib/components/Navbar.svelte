<script lang="ts">
    import { browser } from "$app/environment";
    import { currentEvent } from "$lib/stores/stores";
    import type { EventData } from "$lib/types";
    export let events: (EventData & { hasResults: boolean })[] = [];
    import { onMount, onDestroy } from "svelte";
    import { page } from "$app/stores";
    import { afterNavigate } from "$app/navigation";
    import { registrationOpen, registerHref as openHref } from "$lib/registration";
    import { newTabAttrs } from "$lib/util";

    // id of the dropdown currently open ("about" | "results"), or null.
    let openId: string | null = null;
    let isMobile = false;
    let mobileMenuOpen = false;
    let mediaQuery: MediaQueryList | null = null;
    let mediaQueryHandler: ((e: MediaQueryListEvent) => void) | null = null;
    let navHidden = false;
    let lastY = 0;

    $: registerOpen = $registrationOpen;
    $: registerHref = registerOpen ? $openHref : "/";
    $: path = $page.url.pathname;
    $: latestEvent = events.find((e) => e.hasResults);
    $: aboutActive = ["/about", "/faq", "/practice", "/biology-case-competition"].includes(path);
    $: resultsActive = path === "/live" || path.startsWith("/results/");

    function onScroll() {
        const y = window.scrollY || 0;
        const hide = y > 120 && y > lastY + 4;
        const show = y < lastY - 4 || y <= 120;
        if (hide && !navHidden && !mobileMenuOpen && !openId) navHidden = true;
        else if (show && navHidden) navHidden = false;
        if (Math.abs(y - lastY) > 4) lastY = y;
    }


    onMount(() => {
        if (browser) {
            // Check if device is mobile/touch device
            mediaQuery = window.matchMedia("(max-width: 768px)");
            isMobile = mediaQuery.matches;
            
            // Update mobile detection on resize
            mediaQueryHandler = (e: MediaQueryListEvent) => {
                isMobile = e.matches;
                if (!isMobile && openId) {
                    // Close dropdown when switching to desktop
                    openId = null;
                }
            };
            mediaQuery.addEventListener('change', mediaQueryHandler);
            lastY = window.scrollY || 0;
            window.addEventListener("scroll", onScroll, { passive: true });
        }
    });

    onDestroy(() => {
        if (browser) window.removeEventListener("scroll", onScroll);
        // Clean up event listener to prevent memory leaks
        if (mediaQuery && mediaQueryHandler) {
            mediaQuery.removeEventListener('change', mediaQueryHandler);
        }
    });

    function toggleDropdown(id: string) {
        openId = openId === id ? null : id;
    }

    function openDropdown(id: string) {
        // Only auto-open on hover for desktop
        if (!isMobile) {
            openId = id;
        }
    }

    function closeDropdown(id: string) {
        // Only auto-close on mouse leave for desktop
        if (!isMobile && openId === id) {
            openId = null;
        }
    }

    function onFocusOut(e: FocusEvent, id: string) {
        const next = e.relatedTarget as Node | null;
        if (openId === id && next && !(e.currentTarget as HTMLElement).contains(next)) {
            openId = null;
        }
    }

    function onWindowKeydown(e: KeyboardEvent) {
        if (e.key === "Escape" && openId) {
            const trigger = document.getElementById(openId + "-trigger");
            openId = null;
            trigger?.focus();
        }
    }

    function onWindowClick(e: MouseEvent) {
        if (openId && !(e.target as Element | null)?.closest(".dropdown")) openId = null;
    }

    afterNavigate(() => {
        openId = null;
        mobileMenuOpen = false;
    });

    function toggleMobileMenu() {
        mobileMenuOpen = !mobileMenuOpen;
    }
</script>

<svelte:window on:keydown={onWindowKeydown} on:click={onWindowClick} />

<nav aria-label="Main navigation" class:hidden={navHidden} on:focusin={() => (navHidden = false)}>
    <div class="nav-container">
        <a class="nav-brand" href="/" aria-label="BioBrawl home">
            <img src="/images/biobrawl-stag.webp" alt="" width="44" height="44" />
            <span>BioBrawl</span>
        </a>

        <div id="nav-links" class={"nav-links" + (mobileMenuOpen ? " active" : "")} role="menubar">
            <a href="/" role="menuitem" aria-current={path === "/" ? "page" : undefined}>Home</a>
            <div class="dropdown" role="group" on:mouseleave={() => closeDropdown("about")} on:focusout={(e) => onFocusOut(e, "about")}>
                <button
                    id="about-trigger"
                    on:mouseenter={() => openDropdown("about")}
                    on:click={() => toggleDropdown("about")}
                    aria-expanded={openId === "about"}
                    aria-haspopup="true"
                    aria-controls="about-menu"
                    class="dropdown-trigger"
                    class:active={aboutActive}
                    role="menuitem"
                >
                    About us
                    <svg class="dropdown-icon" class:open={openId === "about"} width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M4 6l4 4 4-4H4z"/>
                    </svg>
                </button>
                <ul
                    id="about-menu"
                    class="dropdown-menu"
                    class:active={openId === "about"}
                    role="menu"
                    aria-labelledby="about-trigger"
                >
                    <li role="none">
                        <a href="/about" role="menuitem" aria-current={path === "/about" ? "page" : undefined}>What is BioBrawl</a>
                    </li>
                    <li role="none">
                        <a href="/biology-case-competition" role="menuitem" aria-current={path === "/biology-case-competition" ? "page" : undefined}>Case competition</a>
                    </li>
                    <li role="none">
                        <a href="/practice" role="menuitem" aria-current={path === "/practice" ? "page" : undefined}>Practice questions</a>
                    </li>
                    <li role="none">
                        <a href="/faq" role="menuitem" aria-current={path === "/faq" ? "page" : undefined}>FAQ</a>
                    </li>
                </ul>
            </div>

            <div class="dropdown" role="group" on:mouseleave={() => closeDropdown("results")} on:focusout={(e) => onFocusOut(e, "results")}>
                <button
                    id="results-trigger"
                    on:mouseenter={() => openDropdown("results")}
                    on:click={() => toggleDropdown("results")}
                    aria-expanded={openId === "results"}
                    aria-haspopup="true"
                    aria-controls="results-menu"
                    class="dropdown-trigger"
                    class:active={resultsActive}
                    role="menuitem"
                >
                    Results
                    <svg class="dropdown-icon" class:open={openId === "results"} width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
                        <path d="M4 6l4 4 4-4H4z"/>
                    </svg>
                </button>
                <ul
                    id="results-menu"
                    class="dropdown-menu"
                    class:active={openId === "results"}
                    role="menu"
                    aria-labelledby="results-trigger"
                >
                    <li role="none">
                        <a href="/live" role="menuitem" aria-current={path === "/live" ? "page" : undefined}>Live results</a>
                    </li>
                    {#if latestEvent}
                    <li role="none">
                        <a href={`/results/${latestEvent.eventID}`} role="menuitem" aria-current={path.startsWith("/results/") ? "page" : undefined}>Past competitions</a>
                    </li>
                    {/if}
                </ul>
            </div>

            <a href="https://helix-ed.org" role="menuitem">HelixEd</a>

            <a class="nav-cta" href={registerHref} {...newTabAttrs(registerHref)} role="menuitem">
                {#if registerOpen}
                    Register for BioBrawl {$currentEvent?.year ?? ""}
                {:else}
                    Registration info
                {/if}
            </a>
        </div>

        <button
            class="mobile-menu-toggle"
            on:click={toggleMobileMenu}
            aria-expanded={mobileMenuOpen}
            aria-controls="nav-links"
            aria-label="Toggle navigation menu"
        >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
                <path fill-rule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
            </svg>
        </button>
    </div>
</nav>

<style lang="scss">
    nav {
        background: $dk-nav-bg;
        -webkit-backdrop-filter: blur(14px);
        backdrop-filter: blur(14px);
        border-bottom: 1px solid $dk-card-border;
        position: sticky;
        top: 0;
        z-index: 1000;
        transition: transform 0.3s ease;

        &.hidden {
            transform: translateY(-100%);
        }
    }

    .nav-container {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: $spacing-lg;
        // 1200px on laptops, wider on big monitors with the page content.
        max-width: calc(var(--content-max) - 40px);
        margin: 0 auto;
        padding: 12px 20px;
    }

    .nav-brand {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-shrink: 0;
        text-decoration: none;

        img {
            height: 44px;
            width: auto;
        }

        span {
            font-size: 20px;
            font-weight: 700;
            color: $dk-text;
        }

        &:hover {
            text-decoration: none;
        }
    }

    .nav-links {
        display: flex;
        align-items: center;
        gap: 24px;

        > a:not(.nav-cta) {
            color: $dk-body;
            font-weight: 500;
            font-size: 15px;
            padding: 6px 0;
            border-bottom: 2px solid transparent;
            transition: color 0.2s ease, border-color 0.2s ease;

            &:hover,
            &[aria-current="page"] {
                color: $dk-accent;
                border-bottom-color: $dk-accent;
                text-decoration: none;
            }
        }
    }

    .dropdown {
        position: relative;
    }

    .dropdown-trigger {
        @include invisible-button;
        display: flex;
        align-items: center;
        gap: 6px;
        color: $dk-body;
        font-weight: 500;
        font-size: 15px;
        font-family: inherit;
        padding: 6px 0;
        border-bottom: 2px solid transparent;
        transition: color 0.2s ease, border-color 0.2s ease;

        &:hover,
        &.active,
        &[aria-expanded="true"] {
            color: $dk-accent;
            border-bottom-color: $dk-accent;
        }
    }

    .dropdown-icon {
        transition: transform 0.2s ease;

        &.open {
            transform: rotate(180deg);
        }
    }

    .dropdown-menu {
        position: absolute;
        top: 100%;
        left: 0;
        min-width: 200px;
        background: rgba(2, 16, 7, 0.96);
        -webkit-backdrop-filter: blur(14px);
        backdrop-filter: blur(14px);
        border: 1px solid $dk-card-border;
        border-radius: $dk-radius-tile;
        box-shadow: 0 18px 40px rgba(1, 14, 5, 0.45);
        padding: 8px 0;
        opacity: 0;
        visibility: hidden;
        transform: translateY(-4px);
        transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
        list-style: none;
        margin: 0;

        &.active {
            opacity: 1;
            visibility: visible;
            transform: translateY(0);
        }

        a {
            display: block;
            padding: 10px 20px;
            color: $dk-body;
            border-bottom: none !important;

            &:hover,
            &[aria-current="page"] {
                background: $dk-band;
                color: $dk-accent;
                text-decoration: none;
            }
        }
    }

    .nav-cta {
        white-space: nowrap;
        @include dk-cta(small);
    }

    .mobile-menu-toggle {
        @include invisible-button;
        display: none;
        padding: 8px;
        color: $dk-text;
    }

    a:focus-visible,
    button:focus-visible {
        outline: 2px solid $dk-accent;
        outline-offset: 3px;
        border-radius: 4px;
    }

    @media (max-width: $mobile-width) {
        .nav-links {
            display: none;
            position: absolute;
            top: 100%;
            left: 0;
            right: 0;
            flex-direction: column;
            align-items: stretch;
            background: rgba(2, 16, 7, 0.96);
            -webkit-backdrop-filter: blur(14px);
            backdrop-filter: blur(14px);
            border-top: 1px solid $dk-card-border;
            border-bottom: 1px solid $dk-card-border;
            padding: 16px 20px 24px;
            gap: 0;
            box-shadow: 0 18px 40px rgba(1, 14, 5, 0.45);

            &.active {
                display: flex;
            }

            > a:not(.nav-cta) {
                font-size: 17px;
                padding: 14px 0;
                text-align: center;
                border-bottom: 1px solid $dk-band-border;
            }
        }

        .dropdown {
            width: 100%;

            .dropdown-trigger {
                width: 100%;
                justify-content: center;
                padding: 14px 0;
                border-bottom: 1px solid $dk-band-border;
                font-size: 17px;
            }
        }

        .dropdown-menu {
            position: static;
            box-shadow: none;
            border: none;
            background: $dk-band;
            border-radius: 0;
            padding: 0;
            max-height: 0;
            overflow: hidden;
            transform: none;
            transition: max-height 0.3s ease, opacity 0.2s ease;

            &.active {
                max-height: 300px;
            }

            a {
                padding: 12px 20px;
                font-size: 15px;
                text-align: left;
                border-bottom: 1px solid $dk-band-border !important;

                &:last-child {
                    border-bottom: none !important;
                }
            }
        }

        .mobile-menu-toggle {
            display: block;
        }

        .nav-cta {
            justify-content: center;
            margin-top: 20px;
        }
    }
</style>

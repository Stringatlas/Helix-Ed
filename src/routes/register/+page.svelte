<script>
    import { currentEvent } from "$lib/stores/stores";
    import { PersonPlusFill} from "svelte-bootstrap-icons";
    import Seo from "$lib/components/Seo.svelte";

</script>

<Seo
    title="Register for BioBrawl 2027 | Online Biology Competition"
    description="Register your team by Jan 9, 2027, 11:59 PM PT. $10 per team, refunded when you finish both rounds. No team yet? We'll match you with teammates."
    path="/register"
/>

<div class="register-page">
    <header class="page-header">
        <h1>{$currentEvent ? `Register for BioBrawl ${$currentEvent.eventID}` : "Registration"}</h1>
        <p class="header-subtitle">An online team biology competition for grades 6 to 12.</p>
    </header>
    
    <main class="page-content">
        {#if $currentEvent}
            {#if $currentEvent.registration?.link}
                <a 
                    class="register-btn register-btn--primary" 
                    href={$currentEvent.registration.link}
                    aria-label="Register for BioBrawl {$currentEvent.eventID}"
                >
                    <PersonPlusFill />
                    Register your team
                </a>
                {#if $currentEvent.registration.interestForm}
                    <a class="interest-link" href={$currentEvent.registration.interestForm}>
                        No team yet? We'll match you with teammates
                    </a>
                {/if}
            {:else if $currentEvent.registration?.alternativeLink}
                <a 
                    class="register-btn register-btn--secondary" 
                    href={$currentEvent.registration.alternativeLink}
                    aria-label="Register for BioBrawl {$currentEvent.eventID} via alternative link"
                >
                    <PersonPlusFill />
                    Register Here
                </a>
            {/if}
            
            <div class="registration-info">
                <div class="info-card">
                    <h2>Registration Details</h2>
                    <ul>
                        {#if $currentEvent.registration?.closes}
                            <li><strong>Deadline:</strong> {$currentEvent.registration.closes}</li>
                        {/if}
                        <li><strong>Cost:</strong> $10 per team, refunded when your team finishes both rounds</li>
                        <li><strong>Buzzer Round:</strong> Sat., Jan. 16, 2027, 8:00 AM to 5:00 PM PT</li>
                        <li><strong>Presentation Round:</strong> one 30-minute slot, Jan. 22 to 24, 2027</li>
                        <li><strong>Prizes:</strong> Over $2,500</li>
                        {#if $currentEvent.location}
                            <li><strong>Location:</strong> {$currentEvent.location}</li>
                        {/if}
                        {#if $currentEvent.rules}
                            <li><strong>Full rules:</strong> <a href={$currentEvent.rules}>Information Document</a></li>
                        {/if}
                        {#if $currentEvent.contact}
                            <li><strong>Questions:</strong> <a href="mailto:{$currentEvent.contact}">{$currentEvent.contact}</a></li>
                        {/if}
                    </ul>
                </div>
            </div>
        {/if}
    </main>
</div>

<style lang="scss">
    .register-page {
        min-height: calc(100vh - 140px);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: $spacing-2xl $spacing-lg;
        background: linear-gradient(135deg, $background-light 0%, $background-color 100%);
    }

    .page-header {
        text-align: center;
        max-width: 800px;
        margin-bottom: $spacing-3xl;
        
        h1 {
            font-size: $font-size-5xl;
            font-weight: 700;
            color: $primary;
            margin-bottom: $spacing-lg;
            line-height: $line-height-tight;
            
            @media (max-width: $mobile-width) {
                font-size: $font-size-4xl;
            }
        }
        
        .header-subtitle {
            font-size: $font-size-xl;
            color: $text-secondary;
            margin: 0;
            line-height: $line-height-normal;
            
            @media (max-width: $mobile-width) {
                font-size: $font-size-lg;
            }
        }
    }

    .page-content {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: $spacing-2xl;
        width: 100%;
        max-width: 600px;
    }

    .register-btn {
        font-size: $font-size-2xl;
        font-weight: 700;
        padding: $spacing-xl $spacing-3xl;
        border-radius: $radius-xl;
        min-width: 280px;
        box-shadow: $shadow-lg;
        
        @include button-base;
        
        &--primary {
            background: linear-gradient(135deg, $primary, $primary-light);
            color: white;
            
            &:hover:not(:disabled) {
                background: linear-gradient(135deg, $primary-dark, $primary);
                transform: translateY(-3px);
                box-shadow: $shadow-xl;
            }
        }
        
        &--secondary {
            background: linear-gradient(135deg, $secondary, $secondary-light);
            color: white;
            
            &:hover:not(:disabled) {
                background: linear-gradient(135deg, $secondary-dark, $secondary);
                transform: translateY(-3px);
                box-shadow: $shadow-xl;
            }
        }
        
        @media (max-width: $mobile-width) {
            font-size: $font-size-xl;
            padding: $spacing-lg $spacing-2xl;
            min-width: 240px;
        }
    }

    .interest-link {
        margin-top: calc(-1 * #{$spacing-lg});
        font-weight: 600;
        color: $primary;
        text-align: center;
    }

    .registration-info {
        width: 100%;
        max-width: 500px;
        
        .info-card {
            background: white;
            border-radius: $radius-xl;
            padding: $spacing-2xl;
            box-shadow: $shadow-md;
            border: 1px solid $border-light;
            
            h2 {
                font-size: $font-size-2xl;
                font-weight: 700;
                color: $primary;
                margin-bottom: $spacing-lg;
                text-align: center;
            }
            
            ul {
                list-style: none;
                padding: 0;
                margin: 0;
                
                li {
                    padding: $spacing-md 0;
                    border-bottom: 1px solid $border-light;
                    font-size: $font-size-lg;
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    
                    &:last-child {
                        border-bottom: none;
                    }
                    
                    strong {
                        color: $text-color;
                        font-weight: 600;
                        min-width: 80px;
                    }
                }
            }
        }
    }

    @media (max-width: $mobile-width) {
        .register-page {
            padding: $spacing-xl $spacing-md;
        }
        
        .page-header {
            margin-bottom: $spacing-2xl;
        }
        
        .registration-info {
            .info-card {
                padding: $spacing-xl;
                
                h2 {
                    font-size: $font-size-xl;
                }
                
                ul li {
                    font-size: $font-size-base;
                    flex-direction: column;
                    align-items: flex-start;
                    gap: $spacing-sm;
                    
                    strong {
                        min-width: auto;
                    }
                }
            }
        }
    }
</style>

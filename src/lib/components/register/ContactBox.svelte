<script lang="ts">
    import Icon from "$lib/components/faq/Icon.svelte";

    /** Address the message is sent to. */
    export let contact: string;
    /** Height of the message field. */
    export let rows = 4;

    // There is no form backend: sending opens the visitor's email app with the
    // message filled in, addressed to the event contact from the CMS.
    let name = "";
    let role = "";
    let email = "";
    let question = "";
    let sent = false;

    function send(e: Event) {
        e.preventDefault();
        const who = [name.trim(), role].filter(Boolean).join(", ");
        const subject = `BioBrawl question${who ? ` from ${who}` : ""}`;
        const body = `${question.trim()}\n\n${[name.trim(), email.trim() && `Reply to: ${email.trim()}`].filter(Boolean).join("\n")}`;
        window.location.href = `mailto:${contact}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
        sent = true;
    }
</script>

<div class="box">
    <div class="head">
        <div class="tile"><Icon name="help" size={26} /></div>
        <div>
            <h3>Still have questions?</h3>
            <p>Ask us right here.</p>
        </div>
    </div>
    {#if sent}
        <div class="sent" role="status">
            Your email app should open with your message ready to send. If it does not, write to <a href="mailto:{contact}">{contact}</a>.
        </div>
    {:else}
        <form on:submit={send}>
            <div class="row">
                <input class="fld" type="text" aria-label="Your name" placeholder="Your name" bind:value={name} />
                <select class="fld role" aria-label="I am a" bind:value={role}>
                    <option value="">I am a…</option>
                    <option>Student</option>
                    <option>Parent</option>
                    <option>Teacher / coach</option>
                    <option>Other</option>
                </select>
            </div>
            <textarea class="fld" {rows} aria-label="Your question" placeholder="Type your question…" required bind:value={question}></textarea>
            <div class="row">
                <input class="fld" type="email" aria-label="Your email" placeholder="Your email" bind:value={email} />
                <button type="submit" class="send">Send <span class="arrow">→</span></button>
            </div>
        </form>
    {/if}
</div>

<style lang="scss">
    .box {
        @include dk-card;
        padding: 22px 24px;
    }

    .head {
        display: flex;
        align-items: center;
        gap: 16px;
        margin-bottom: 14px;

        h3 {
            margin: 0;
            font-size: 22px;
            font-weight: 700;
            color: $dk-text;
        }

        p {
            margin: 2px 0 0;
            font-size: 15px;
            color: $dk-muted;
        }
    }

    .tile {
        width: 52px;
        height: 52px;
        border-radius: 16px;
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(0, 224, 0, 0.35);
        color: $dk-accent;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
    }

    form {
        display: flex;
        flex-direction: column;
        gap: 10px;
    }

    .row {
        display: flex;
        gap: 8px;
    }

    .fld {
        font: inherit;
        font-size: 15px;
        color: $dk-text;
        background: rgba(0, 0, 0, 0.35);
        border: 1px solid rgba(60, 255, 90, 0.35);
        border-radius: 12px;
        padding: 11px 14px;
        width: 100%;
        box-sizing: border-box;
        min-height: 44px;
        flex: 1 1 0;
        min-width: 0;

        &::placeholder {
            color: #8fb89a;
        }

        &:focus {
            outline: none;
            border-color: $dk-accent;
            box-shadow: 0 0 0 3px rgba(60, 255, 90, 0.18);
        }
    }

    textarea.fld {
        flex: none;
        resize: vertical;
        line-height: 1.5;
    }

    select.fld {
        flex: 0 0 140px;
        appearance: none;
        -webkit-appearance: none;
        color-scheme: dark;
        cursor: pointer;
        padding-right: 36px;
        background-image: linear-gradient(45deg, transparent 50%, #3cff5a 50%), linear-gradient(135deg, #3cff5a 50%, transparent 50%);
        background-position: calc(100% - 18px) 50%, calc(100% - 13px) 50%;
        background-size: 5px 5px, 5px 5px;
        background-repeat: no-repeat;

        option {
            background: $dk-forest-deep;
            color: $dk-text;
        }

        @media (max-width: 420px) {
            flex-basis: 110px;
        }
    }

    .send {
        @include dk-cta;
        flex-shrink: 0;
        font: inherit;
        font-size: 15px;
        font-weight: 700;
        padding: 9px 18px;
        min-height: 44px;
        gap: 8px;
    }

    .sent {
        background: rgba(0, 224, 0, 0.1);
        border: 1px solid rgba(60, 255, 90, 0.45);
        border-radius: 14px;
        padding: 16px;
        font-size: 15px;
        line-height: 1.5;
        color: $dk-text;

        a {
            color: $dk-accent;
            text-decoration: underline;
            overflow-wrap: anywhere;
        }
    }
</style>

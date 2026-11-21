<script lang="ts">
  import { accentContrastVars } from "../../client/src/contrast";
  // STATIC MOCK of the real chatporch widget — drives a live preview from the
  // Appearance form state so the customer sees colors/title/label/image
  // changes before saving.
  //
  // ⚠️ KEEP IN SYNC with the real widget. The structure and CSS below mirror:
  //   - client/src/index.ts         (mountTrigger — trigger button DOM)
  //   - client/src/trigger.css      (trigger styling)
  //   - client/src/dialog.ts        (DialogController.render — dialog DOM)
  //   - client/src/dialog.css       (dialog styling)
  //
  // Those files have reciprocal "sync" comments pointing back here. If you
  // change a structural element, an SVG icon, padding/border-radius, or a
  // color variable in the widget, mirror it in this file (and vice versa).
  //
  // What's intentionally simplified vs. the real widget:
  //   - Dialog is rendered inline (not via <dialog showModal>); no backdrop.
  //   - Smaller fixed dimensions so it fits a sidebar column without scaling.
  //   - Fake sample messages + starter pills, no streaming, all inputs disabled.
  //   - Hover/focus states are present but don't matter (preview isn't interactive).

  type Props = {
    triggerMode: "text" | "image";
    triggerLabel: string;
    triggerImageUrl: string | null;
    triggerBg: string;
    triggerFg: string;
    dialogTitle: string;
    contrastAccent: string;
    baseAccent: string;
    showBranding: boolean;
  };

  let {
    triggerMode,
    triggerLabel,
    triggerImageUrl,
    triggerBg,
    triggerFg,
    dialogTitle,
    contrastAccent,
    baseAccent,
    showBranding,
  }: Props = $props();

  // Empty override → unset the var so the dashboard-palette fallback wins.
  // Mirrors how client/src/theme.ts skips empty entries when building :host.
  let styleVars = $derived(
    [
      triggerBg && `--_trigger-bg:${triggerBg}`,
      triggerFg && `--_trigger-fg:${triggerFg}`,
      contrastAccent && `--_accent-1:${contrastAccent}`,
      baseAccent && `--_accent-2:${baseAccent}`,
    ]
      .filter(Boolean)
      .join(";"),
  );

  let dialogEl: HTMLDivElement;
  $effect(() => {
    void styleVars; // re-derive when the accents change
    for (const [prop, value] of Object.entries(accentContrastVars(dialogEl))) {
      dialogEl.style.setProperty(prop, value);
    }
  });
</script>

<!-- inert blocks all interaction without applying disabled visuals — the
     dashboard's global `button:disabled { opacity: 0.6 }` would dim every
     mock button if we used the disabled attr here. -->
<aside class="preview" style={styleVars} inert>
  <h3>Preview</h3>

  <div class="block">
    <p class="block-label">Trigger button</p>
    <div class="trigger-stage">
      {#if triggerMode === "image" && triggerImageUrl}
        <!-- Sync: client/src/index.ts mountTrigger (image branch) + .trigger-image in trigger.css -->
        <button type="button" class="trigger-image" aria-label="Ask AI">
          <img src={triggerImageUrl} alt="" />
        </button>
      {:else}
        <!-- Sync: client/src/index.ts mountTrigger (text branch) + .trigger-floating in trigger.css -->
        <button type="button" class="trigger-floating">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M19 9l1.25-2.75L23 5l-2.75-1.25L19 1l-1.25 2.75L15 5l2.75 1.25L19 9zm-7.5.5L9 4 6.5 9.5 1 12l5.5 2.5L9 20l2.5-5.5L17 12l-5.5-2.5zM19 15l-1.25 2.75L15 19l2.75 1.25L19 23l1.25-2.75L23 19l-2.75-1.25L19 15z"
              fill="currentColor"
            />
          </svg>
          <span>{triggerLabel || "Ask AI"}</span>
        </button>
      {/if}
    </div>
  </div>

  <div class="block">
    <p class="block-label">Chat window</p>
    <!-- Sync: client/src/dialog.ts DialogController.render + .dialog in dialog.css -->
    <div class="dialog" bind:this={dialogEl}>
      <header class="header">
        <span class="title">
          {#if triggerMode === "image" && triggerImageUrl}
            <img class="title-avatar" src={triggerImageUrl} alt="" />
          {/if}
          {dialogTitle || "Ask AI"}
        </span>
        <div class="actions">
          <button type="button" class="icon-btn" aria-label="New chat">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M11 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                fill="none"
              />
              <path
                d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                fill="none"
              />
            </svg>
          </button>
          <button type="button" class="icon-btn" aria-label="Hide chat">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6L6 18"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                fill="none"
              />
            </svg>
          </button>
        </div>
      </header>
      <div class="messages">
        <div class="message message-assistant">Hi! How can I help?</div>
        <div class="message message-user">What are your hours?</div>
        <div class="message message-assistant">
          We're open Mon–Fri, 9am to 6pm. See our <a href="https://example.com/contact" onclick={(e) => e.preventDefault()}>contact page</a>.
        </div>
      </div>
      <div class="starters">
        <button type="button" class="starter">Pricing?</button>
        <button type="button" class="starter">Get a quote</button>
      </div>
      <form class="form">
        <input class="input" placeholder="Type your question..." disabled />
        <button type="button" class="send" aria-label="Send">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 19V5M5 12l7-7 7 7"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
              fill="none"
            />
          </svg>
        </button>
      </form>
      {#if showBranding}
        <!-- Sync: client/src/dialog.ts render (branding footer) + .branding in dialog.css -->
        <span class="branding">Powered by <strong>Chatporch</strong></span>
      {/if}
    </div>
  </div>
</aside>

<style>
  /*
   * ⚠️ Most of the CSS below mirrors client/src/trigger.css and
   * client/src/dialog.css. When you tweak padding/radius/colors there,
   * tweak them here too. The internal --_ aliases match the widget's
   * naming so the override flow is identical (empty form value → var
   * stays unset → widget HWB fallback kicks in).
   *
   * One intentional deviation: dialog is sized smaller (22rem × 28rem)
   * to fit the sidebar column. Real widget is min(100vw-2rem, 32rem) ×
   * min(80vh, 36rem).
   *
   * Palette is the WIDGET's hardcoded HWB defaults — the same values the
   * real widget renders on a host site with no --clr-* tokens defined.
   * That makes the preview an honest "no-customization baseline" rather
   * than borrowing the dashboard's orange palette. On a real customer
   * site the widget inherits --clr-* from the host (and is overridden
   * by anything the customer sets in this form on top); we can't read
   * the host site's CSS from here, so the un-themed baseline is the most
   * faithful thing we can show.
   */

  .preview {
    /* ⚠️ SYNC: these HWB values mirror the :host { var(--clr-*, ...) }
       fallbacks in client/src/dialog.css. Same values also duplicated in
       WIDGET_DEFAULTS in Appearance.svelte so the form's color swatches
       resolve to the same colors the preview renders. Update all three
       together if the widget's hardcoded fallbacks ever change. */
    --_base: hwb(0 97% 3%);
    --_base-2: hwb(218 91% 5%);
    --_base-3: hwb(0 84% 16%);
    --_contrast: hwb(0 11% 89%);
    --_contrast-3: hwb(0 33% 67%);
    --_accent-1: hwb(231 13% 0%);
    --_accent-2: hwb(201 57% 0%);
    --_on-accent: var(--_base);
    --_on-accent-2: var(--_contrast);
    --_accent-ink: var(--_accent-1);

    position: sticky;
    top: 1rem;
    align-self: flex-start;
    width: 100%;
    max-width: 24rem;
    padding: 1rem;
    /* Chrome (wrapper border/background/heading) uses dashboard --clr-*
       so the preview pane blends with the surrounding editor. Only the
       widget content inside uses widget defaults. */
    border: 1px solid var(--clr-base-3);
    border-radius: 0.75rem;
    background: var(--clr-base-2);
  }

  .preview h3 {
    margin: 0 0 0.75rem;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.06em;
    color: var(--clr-contrast-3);
  }

  .block {
    margin-block-end: 1rem;

    &:last-child { margin-block-end: 0; }
  }

  .block-label {
    margin: 0 0 0.5rem;
    font-size: 0.75rem;
    color: var(--clr-contrast-3);
  }

  /* The stage just gives the trigger button room to render with shadow + the
     small hover transform without clipping. Not part of the real widget.
     Background uses --_base (widget default) so the trigger pill is shown
     against the same neutral surface a host site without --clr-* tokens
     would render against. Border stays dashboard --clr-base-3 because it's
     editor chrome — a hint that this is a preview, not real content. */
  .trigger-stage {
    display: flex;
    justify-content: center;
    align-items: center;
    padding: 1rem;
    border: 1px dashed var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--_base);
    min-height: 5rem;
  }

  /* -------- TRIGGER — mirrors client/src/trigger.css -------- */

  .trigger-floating {
    /* No `position: fixed` here — we render inline inside the preview stage.
       Everything else matches .trigger-floating in trigger.css. */
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.375rem 1.25rem 0.375rem 1rem;
    border-radius: 12px;
    background: var(--_trigger-bg, var(--_contrast));
    color: var(--_trigger-fg, var(--_base));
    border: none;
    font: inherit;
    font-size: 0.9375rem;
    font-weight: 500;
    box-shadow: 0 12px 28px -8px rgba(0, 0, 0, 0.35);
    cursor: default;

    & svg {
      width: 1.125rem;
      height: 1.125rem;
    }
  }

  .trigger-image {
    background: transparent;
    border: none;
    padding: 0;
    border-radius: 0;
    box-shadow: none;
    color: inherit;
    cursor: default;

    & img {
      display: block;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      object-fit: cover;
    }
  }

  /* -------- DIALOG — mirrors client/src/dialog.css -------- */

  .dialog {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 28rem;
    background: var(--_base);
    color: var(--_contrast);
    border: 1px solid var(--_base-3);
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 24px 48px -16px rgba(0, 0, 0, 0.25);
    font-size: 0.875rem;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0.875rem 1.25rem;
    border-bottom: 1px solid var(--_base-3);
    flex-shrink: 0;
  }

  .title {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-weight: 600;

    /* Accent dot. Hidden when the title contains an avatar image — mirrors
       the `:has(.title-avatar)::before { display: none }` rule. */
    &::before {
      content: "";
      width: 0.5rem;
      height: 0.5rem;
      border-radius: 50%;
      background: var(--_accent-1);
    }
    &:has(.title-avatar)::before {
      display: none;
    }
  }

  .title-avatar {
    width: 32px;
    height: 32px;
    border-radius: 50%;
    object-fit: cover;
  }

  .actions {
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .icon-btn {
    background: none;
    border: none;
    padding: 0.375rem;
    border-radius: 8px;
    color: var(--_contrast);
    cursor: default;
    display: grid;
    place-items: center;

    & svg {
      width: 1rem;
      height: 1rem;
    }
  }

  .messages {
    flex: 1;
    overflow-y: auto;
    padding: 0.875rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.625rem;
  }

  .message {
    max-width: 85%;
    padding: 0.5rem 0.75rem;
    border-radius: 12px;
    font-size: 0.8125rem;
    line-height: 1.4;
  }

  .message-user {
    align-self: flex-end;
    background: var(--_accent-2);
    color: var(--_on-accent-2);
  }

  .message-assistant {
    align-self: flex-start;
    background: var(--_base-2);
    color: var(--_contrast);
  }

  /* Mirrors .message a in client/src/dialog.css. font-weight: inherit
     fights off the dashboard's global `div a { font-weight: 500 }` rule
     (in global.css) — the real widget's links render at normal weight. */
  .message a {
    color: var(--_accent-ink);
    text-underline-offset: 2px;
    font-weight: inherit;
  }

  .starters {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    padding: 0 1rem 0.625rem;
  }

  .starter {
    border: 1px solid var(--_base-3);
    background: var(--_base-2);
    color: var(--_contrast);
    padding: 0.25rem 0.625rem;
    border-radius: 999px;
    font: inherit;
    font-size: 0.75rem;
    cursor: default;
  }

  .form {
    display: flex;
    /* The dashboard's global `form { flex-direction: column }` rule (in
       app.css) leaks into this preview — the real widget renders inside
       a shadow root where that rule can't reach. Reset it explicitly so
       send button sits to the right of the input, matching the live widget. */
    flex-direction: row;
    gap: 0.5rem;
    align-items: flex-end;
    padding: 0.625rem 0.875rem 0.875rem;
    border-top: 1px solid var(--_base-3);
    flex-shrink: 0;
    margin: 0;
  }

  .input {
    flex: 1;
    border: 1px solid var(--_base-3);
    border-radius: 12px;
    background: var(--_base);
    color: var(--_contrast-3);
    padding: 0.5rem 0.75rem;
    font: inherit;
    font-size: 0.8125rem;
    width: auto;
    cursor: default;
  }

  .send {
    flex-shrink: 0;
    width: 2.25rem;
    height: 2.25rem;
    background: var(--_accent-1);
    color: var(--_on-accent);
    border: none;
    border-radius: 12px;
    display: grid;
    place-items: center;
    padding: 0;
    cursor: default;

    & svg {
      width: 1rem;
      height: 1rem;
    }
  }

  /* Mirrors .branding in client/src/dialog.css (smaller, like the rest of
     the preview). Negative margin eats into the form's bottom padding the
     same way the real widget does. */
  .branding {
    flex-shrink: 0;
    margin-top: -0.375rem;
    text-align: center;
    padding: 0 1rem 0.5rem;
    font-size: 0.625rem;
    color: var(--_contrast-3);

    & strong { font-weight: 600; }
  }
</style>

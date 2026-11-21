<script lang="ts">
  import { onMount } from "svelte";
  import { agentPath, readError, useApi } from "./api";
  import { toast } from "./toast.svelte";
  import AppearancePreview from "./AppearancePreview.svelte";

  // Appearance tab — visual config only. Two sections: "Trigger button"
  // (text label OR image, toggled via a radio — only one field is visible
  // at a time) and "Chat window" (title + button color). Loads the same
  // /admin/agents/:key/config payload as SystemPrompt.svelte and patches
  // just the appearance fields. Each tab owns its own form so switching
  // tabs unmounts/remounts (consistent with Chat log / Setup).

  type Appearance = {
    agentKey: string;
    dialogTitle: string;
    triggerLabel: string;
    themeOverrides: Record<string, string>;
    triggerImageUrl: string | null;
  };

  type Props = { agentKey: string };
  let { agentKey }: Props = $props();
  const api = useApi();

  let loaded = $state<Appearance | null>(null);
  let form = $state<Appearance | null>(null);
  // Read-only here (staff-only field, edited on the Staff tab) — drives
  // whether the preview shows the "Powered by Chatporch" footer so the
  // customer sees an honest mock of their widget.
  let hideBranding = $state(false);
  let loading = $state(true);
  let saving = $state(false);
  let error = $state<string | null>(null);

  $effect(() => {
    agentKey;
    void load();
  });

  async function load() {
    loading = true;
    error = null;
    try {
      const res = await api.fetch(agentPath(agentKey, "/config"));
      if (!res.ok) {
        error = (await readError(res)).error;
        return;
      }
      const json = (await res.json()) as {
        config: {
          agentKey: string;
          dialogTitle: string;
          triggerLabel: string;
          themeOverrides: Record<string, string>;
          triggerImageUrl: string | null;
          hideBranding: boolean;
        };
      };
      const next: Appearance = {
        agentKey: json.config.agentKey,
        dialogTitle: json.config.dialogTitle,
        triggerLabel: json.config.triggerLabel,
        themeOverrides: json.config.themeOverrides,
        triggerImageUrl: json.config.triggerImageUrl,
      };
      hideBranding = json.config.hideBranding;
      loaded = next;
      form = clone(next);
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loading = false;
    }
  }

  function clone<T>(v: T): T {
    return JSON.parse(JSON.stringify(v)) as T;
  }

  function buildPatch(): Record<string, unknown> {
    if (!loaded || !form) return {};
    const patch: Record<string, unknown> = {};
    const keys: (keyof Appearance)[] = [
      "dialogTitle",
      "triggerLabel",
      "themeOverrides",
    ];
    for (const k of keys) {
      if (JSON.stringify(loaded[k]) !== JSON.stringify(form[k])) {
        patch[k] = form[k];
      }
    }
    // The radio choice — not the form field — decides whether we save the
    // URL or null it. This lets the user toggle Text/Image freely without
    // losing the uploaded preview; only Save commits the choice.
    const effectiveImageUrl =
      triggerMode === "text" ? null : form.triggerImageUrl;
    if (effectiveImageUrl !== loaded.triggerImageUrl) {
      patch.triggerImageUrl = effectiveImageUrl;
    }
    return patch;
  }

  let dirty = $derived(Object.keys(buildPatch()).length > 0);

  async function save() {
    if (!form || saving) return;
    const patch = buildPatch();
    if (Object.keys(patch).length === 0) return;
    saving = true;
    error = null;
    // Capture before the patch so we can tell if the user cleared the image
    // and we need to destroy the stored image after the DB write succeeds.
    const hadImageBefore = !!loaded?.triggerImageUrl;
    try {
      const res = await api.fetch(agentPath(agentKey, "/config"), {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) {
        error = (body as { error?: string }).error ?? `HTTP ${res.status}`;
        return;
      }
      const next = body as {
        config: {
          agentKey: string;
          dialogTitle: string;
          triggerLabel: string;
          themeOverrides: Record<string, string>;
          triggerImageUrl: string | null;
        };
      };
      const merged: Appearance = {
        agentKey: next.config.agentKey,
        dialogTitle: next.config.dialogTitle,
        triggerLabel: next.config.triggerLabel,
        themeOverrides: next.config.themeOverrides,
        triggerImageUrl: next.config.triggerImageUrl,
      };
      loaded = merged;
      form = clone(merged);
      toast("Saved.");
      // Cleanup the orphaned stored image when the field went from set to
      // cleared. Fire-and-forget — the DB is already authoritative.
      if (hadImageBefore && !merged.triggerImageUrl) {
        void destroyImage();
      }
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      saving = false;
    }
  }

  function reset() {
    if (!loaded) return;
    form = clone(loaded);
    triggerMode = loaded.triggerImageUrl ? "image" : "text";
    error = null;
  }

  // Trigger image upload. The client hides the transport (cookie: signed
  // direct-to-Cloudinary; token: the Worker stores it). Save commits the URL.
  let uploadingImage = $state(false);
  let uploadError = $state<string | null>(null);

  const IMAGE_EXTS = ["png", "jpg", "jpeg", "webp", "gif"];
  const IMAGE_MAX_BYTES = 2 * 1024 * 1024;

  async function onFilePick(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    if (!file || !form) return;
    // Reset the input so re-picking the same file fires onchange again.
    input.value = "";
    await uploadImage(file);
  }

  async function uploadImage(file: File) {
    uploadError = null;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!IMAGE_EXTS.includes(ext)) {
      uploadError = "Use a PNG, JPG, WebP, or GIF.";
      return;
    }
    if (file.size > IMAGE_MAX_BYTES) {
      uploadError = "Image must be 2 MB or smaller.";
      return;
    }

    uploadingImage = true;
    try {
      const url = await api.uploadTriggerImage(agentKey, file);
      if (!form) return;
      form.triggerImageUrl = url;
    } catch (e) {
      uploadError = e instanceof Error ? e.message : String(e);
    } finally {
      uploadingImage = false;
    }
  }

  async function destroyImage(): Promise<void> {
    try {
      await api.removeTriggerImage(agentKey);
    } catch {
      // Best-effort. The DB row is already cleared by the PATCH; a stray
      // stored image is wasted bytes but won't affect customers.
    }
  }

  // `accent1` (Contrast accent) drives five surfaces inside the open dialog:
  // send button background, title dot, message links, starter-pill hover
  // border, input focus ring. `accent2` (Base accent) is the user-message
  // bubble background. The trigger pill on the host page has its own dedicated
  // `triggerBg` / `triggerFg` knobs (below) — falls back to --_contrast /
  // --_base when unset.
  let contrastAccent = $derived(form?.themeOverrides.accent1 ?? "");
  let baseAccent = $derived(form?.themeOverrides.accent2 ?? "");
  let triggerBg = $derived(form?.themeOverrides.triggerBg ?? "");
  let triggerFg = $derived(form?.themeOverrides.triggerFg ?? "");

  // Empty-override swatches mirror what AppearancePreview renders when the
  // form field is blank: the widget's own hardcoded HWB defaults — the same
  // values baked into client/src/dialog.css's :host { var(--clr-*, ...) }
  // fallbacks. So the picker honestly shows "this is what the widget looks
  // like with no customization," not a stand-in based on the dashboard's
  // brand palette.
  //
  // ⚠️ SYNC: these literals are duplicated in three places — keep them all
  // in step if the widget's defaults ever change:
  //   - client/src/dialog.css     (the source of truth, used by the live widget)
  //   - dashboard/src/AppearancePreview.svelte (the .preview { --_* } block)
  //   - here
  //
  // Chain mirrors trigger.css + dialog.css:
  //   triggerBg → --_contrast    triggerFg → --_base
  //   accent1   → --_accent-1    accent2   → --_accent-2
  const WIDGET_DEFAULTS = {
    triggerBg: "hwb(0 11% 89%)",
    triggerFg: "hwb(0 97% 3%)",
    accent1: "hwb(231 13% 0%)",
    accent2: "hwb(201 57% 0%)",
  } as const;

  let fallbackSwatches = $state({
    triggerBg: "#1c1c1c",
    triggerFg: "#ffffff",
    accent1: "#2563eb",
    accent2: "#92c4db",
  });

  // <input type="color"> only accepts hex. A canvas parses any CSS color and
  // reads an opaque one back as #rrggbb, with no DOM node for host-page CSS
  // (the WordPress bundle) to restyle. Static after mount; widget defaults
  // never change at runtime.
  function resolveCssColorToHex(css: string): string {
    const ctx = document.createElement("canvas").getContext("2d");
    if (!ctx) return "#000000";
    ctx.fillStyle = css;
    const out = String(ctx.fillStyle);
    return /^#[0-9a-f]{6}$/i.test(out) ? out : "#000000";
  }

  onMount(() => {
    fallbackSwatches = {
      triggerBg: resolveCssColorToHex(WIDGET_DEFAULTS.triggerBg),
      triggerFg: resolveCssColorToHex(WIDGET_DEFAULTS.triggerFg),
      accent1: resolveCssColorToHex(WIDGET_DEFAULTS.accent1),
      accent2: resolveCssColorToHex(WIDGET_DEFAULTS.accent2),
    };
  });

  function setOverride(key: string, v: string) {
    if (!form) return;
    const next = { ...form.themeOverrides };
    if (v.trim() === "") {
      delete next[key];
    } else {
      next[key] = v.trim();
    }
    form.themeOverrides = next;
  }

  // Trigger display mode: text label or image. Derived from the loaded row
  // (image URL set ⇒ image mode), then user-controlled via the radio.
  let triggerMode = $state<"text" | "image">("text");
  $effect(() => {
    if (loaded) triggerMode = loaded.triggerImageUrl ? "image" : "text";
  });

  function setTriggerMode(m: "text" | "image") {
    if (!form) return;
    triggerMode = m;
    uploadError = null;
    // Form fields (triggerImageUrl, triggerLabel) are preserved across toggles
    // — buildPatch translates the radio choice into the right server payload
    // at save time. Toggling without saving is non-destructive.
  }
</script>

{#if loading}
  <div class="muted">Loading…</div>
{:else if error && !loaded}
  <div class="banner error">{error}</div>
{:else if form && loaded}
  {#if error}
    <div class="banner error">{error}</div>
  {/if}

  <div class="layout">
    <div class="form-col">
  <section>
    <h2 style="margin-block-start:0">Trigger button</h2>

    <fieldset class="trigger-mode">
      <legend class="sr-only">Display as</legend>
      <label class="radio">
        <input
          type="radio"
          name="trigger-mode"
          value="text"
          checked={triggerMode === "text"}
          onchange={() => setTriggerMode("text")}
        />
        Text label
      </label>
      <label class="radio">
        <input
          type="radio"
          name="trigger-mode"
          value="image"
          checked={triggerMode === "image"}
          onchange={() => setTriggerMode("image")}
        />
        Image
      </label>
    </fieldset>

    {#if triggerMode === "text"}
     
      <fieldset class="trigger-button-fieldset">
       <label>
        Trigger button label (We recommend leaving "Ask AI")
        <input type="text" bind:value={form.triggerLabel} placeholder="Ask AI" />
      </label>
        <label>
          Trigger button background (Tip: Leave black or neutral to not compete with your site's Call-to-Action buttons)
          <div class="color-row">
            <input
              type="color"
              value={triggerBg || fallbackSwatches.triggerBg}
              oninput={(e) => setOverride("triggerBg", (e.currentTarget as HTMLInputElement).value)}
            />
            <input
              type="text"
              value={triggerBg}
              oninput={(e) => setOverride("triggerBg", (e.currentTarget as HTMLInputElement).value)}
              placeholder="(default)"
            />
            {#if triggerBg}
              <button type="button" class="link" onclick={() => setOverride("triggerBg", "")}>Clear</button>
            {/if}
          </div>
        </label>
        <label>
          Trigger button text color
          <div class="color-row">
            <input
              type="color"
              value={triggerFg || fallbackSwatches.triggerFg}
              oninput={(e) => setOverride("triggerFg", (e.currentTarget as HTMLInputElement).value)}
            />
            <input
              type="text"
              value={triggerFg}
              oninput={(e) => setOverride("triggerFg", (e.currentTarget as HTMLInputElement).value)}
              placeholder="(default)"
            />
            {#if triggerFg}
              <button type="button" class="link" onclick={() => setOverride("triggerFg", "")}>Clear</button>
            {/if}
          </div>
        </label>
      </fieldset>
    {:else}
      <div class="image-upload">
        <div class="image-row">
          <div class="image-preview" class:empty={!form.triggerImageUrl}>
            {#if form.triggerImageUrl}
              <img src={form.triggerImageUrl} alt="" />
            {:else}
              <span>No image</span>
            {/if}
          </div>
          <div class="image-actions">
            <label class="upload-btn" class:disabled={uploadingImage}>
              {uploadingImage ? "Uploading…" : form.triggerImageUrl ? "Replace" : "Upload image"}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onchange={onFilePick}
                disabled={uploadingImage}
              />
            </label>
            {#if form.triggerImageUrl}
              <button
                type="button"
                class="link"
                onclick={() => (form!.triggerImageUrl = null)}
                disabled={uploadingImage}
              >Remove</button>
            {/if}
          </div>
        </div>
        {#if uploadError}
          <p class="hint error">{uploadError}</p>
        {/if}
        <p class="hint">PNG, JPG, WebP, or GIF. Max 2 MB.</p>
      </div>
    {/if}
  </section>

  <section>
    <h2>Chat window</h2>

    <fieldset class="chat-window-fieldset">
      <label>
        Title
        <input type="text" bind:value={form.dialogTitle} placeholder="Ask AI" />
      </label>
      <label>
        Contrast accent
        <div class="color-row">
          <input
            type="color"
            value={contrastAccent || fallbackSwatches.accent1}
            oninput={(e) => setOverride("accent1", (e.currentTarget as HTMLInputElement).value)}
          />
          <input
            type="text"
            value={contrastAccent}
            oninput={(e) => setOverride("accent1", (e.currentTarget as HTMLInputElement).value)}
            placeholder="(default)"
          />
          {#if contrastAccent}
            <button type="button" class="link" onclick={() => setOverride("accent1", "")}>Clear</button>
          {/if}
        </div>
      </label>
      <label>
        Base accent
        <div class="color-row">
          <input
            type="color"
            value={baseAccent || fallbackSwatches.accent2}
            oninput={(e) => setOverride("accent2", (e.currentTarget as HTMLInputElement).value)}
          />
          <input
            type="text"
            value={baseAccent}
            oninput={(e) => setOverride("accent2", (e.currentTarget as HTMLInputElement).value)}
            placeholder="(default)"
          />
          {#if baseAccent}
            <button type="button" class="link" onclick={() => setOverride("accent2", "")}>Clear</button>
          {/if}
        </div>
      </label>
    </fieldset>
  </section>

  <div class="save-bar">
    <span class="dirty" class:active={dirty}>
      {dirty ? "Unsaved changes" : "No changes"}
    </span>
    <div class="save-actions">
      <button type="button" class="secondary" onclick={reset} disabled={!dirty || saving}>
        Reset
      </button>
      <button type="button" onclick={save} disabled={!dirty || saving}>
        {saving ? "Saving…" : "Save"}
      </button>
    </div>
  </div>
    </div>
    <AppearancePreview
      {triggerMode}
      triggerLabel={form.triggerLabel}
      triggerImageUrl={form.triggerImageUrl}
      {triggerBg}
      {triggerFg}
      dialogTitle={form.dialogTitle}
      {contrastAccent}
      {baseAccent}
      showBranding={!hideBranding}
    />
  </div>
{/if}

<style>
  /* Two-column layout: form on the left, sticky live preview on the right.
     Wraps to a single column on narrow viewports so the preview drops below
     the form rather than getting squeezed. */
  .layout {
    display: flex;
    gap: 1.5rem;
    align-items: flex-start;
    flex-wrap: wrap;
  }

  .form-col {
    flex: 1 1 22rem;
    min-width: 0;
  }

  /* The sticky save-bar in app.css uses negative horizontal margin to bleed
     to the container edge. Inside .form-col that bleed now leaks past the
     column — clip it back so it lines up with the form column instead. */
  .form-col :global(.save-bar) {
    margin-inline: 0;
  }

  .trigger-mode {
    display: flex;
    gap: 1.25rem;
    border: 0;
    padding: 0;
    margin-block-end: 1rem;
  }

  label.radio {
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    color: var(--clr-contrast);

    input { width: auto; }
  }

  .color-row {
    display: flex;
    align-items: center;
    gap: 0.5rem;

    input[type="color"] {
      width: 2.5rem;
      height: 2.25rem;
      padding: 0;
      border: none;
      background: var(--clr-base-2);
      cursor: pointer;
      flex-shrink: 0;
    }

    input[type="text"] {
      flex: 1;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    }
  }

  .image-upload {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .image-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .image-preview {
    display: grid;
    place-items: center;
    width: 5rem;
    height: 5rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--clr-base-2);
    overflow: hidden;

    img {
      max-width: 100%;
      max-height: 100%;
      object-fit: contain;
    }

    &.empty {
      color: var(--clr-contrast-3);
      font-size: 0.75rem;
    }
  }

  .image-actions {
    display: flex;
    align-items: center;
    gap: 0.75rem;
  }

  .upload-btn {
    display: inline-flex;
    align-items: center;
    padding: 0.4rem 0.75rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.375rem;
    background: var(--clr-base-2);
    color: var(--clr-contrast);
    font-size: 0.875rem;
    cursor: pointer;

    &:hover { background: var(--clr-base); }
    &.disabled { opacity: 0.6; pointer-events: none; }

    input { display: none; }
  }

  .hint.error { color: var(--clr-danger-contrast); }

  .chat-window-fieldset, .trigger-button-fieldset {
    border: none;
    display: flex;
    flex-direction: column;
    gap: 1.125rem;
    padding: 0;
  }
</style>

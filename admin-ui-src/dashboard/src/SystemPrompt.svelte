<script lang="ts" module>
  // In-flight auto-imports by agent key. Tab switches remount this component;
  // without this, coming back mid-import (GET still says importPending) would
  // start a second billable crawl.
  const autoImports = new Map<string, Promise<Response>>();
</script>

<script lang="ts">
  import { agentPath, readError, useApi } from "./api";
  import { toast } from "./toast.svelte";

  // System prompt tab — every field that shapes the bot's system prompt
  // (identity, voice, knowledge, instructions) plus starter prompts. PATCH
  // sends only changed fields (computed by diffing the form against the
  // last-loaded snapshot). Limits and danger zone live on the Advanced tab;
  // appearance lives on the Appearance tab.

  // widget: "contact" | "booking" today; an unknown value (a newer server) is
  // kept and shown as-is.
  type Starter = { q: string; a?: string; widget?: string };
  const KNOWN_WIDGETS = ["contact", "booking"];

  type PromptConfig = {
    agentKey: string;
    name: string | null;
    businessDescription: string;
    fallbackInstruction: string | null;
    instructions: string | null;
    knowledge: string | null;
    starterPrompts: Starter[];
    bookingUrl: string | null;
    leadEmail: string | null;
    contactFormUrl: string | null;
  };

  type Props = {
    agentKey: string;
    onChanged?: () => void;
    // WordPress bundle only: the site to import from, run automatically (and
    // saved) when the server reports importPending.
    siteUrl?: string;
    // WordPress preview bots: the server refuses import, file transcription
    // and lead emails for them.
    preview?: boolean;
  };
  let { agentKey, onChanged, siteUrl, preview = false }: Props = $props();
  const api = useApi();

  let loaded = $state<PromptConfig | null>(null);
  let form = $state<PromptConfig | null>(null);
  let loading = $state(true);
  let saving = $state(false);
  let error = $state<string | null>(null);

  // Dead links the server found in the fields we just saved (the bot quotes
  // config URLs verbatim to visitors, so a 404 here reaches customers).
  // Advisory: the save itself succeeded. Cleared on the next save/reset.
  let linkWarnings = $state<{ url: string; reason: string }[]>([]);

  // "Build from your website" import. agentKey IS the apex domain by
  // convention, so it's the obvious default. Shown bare (no scheme) — it's the
  // domain the customer recognizes; the server prepends https:// and follows
  // any apex→www redirect, so we don't display a misleading scheme/host.
  let importUrl = $state("");
  let importing = $state(false);
  let importError = $state<string | null>(null);
  let importNote = $state<string | null>(null);

  // "Add a menu or price list": the server transcribes a PDF/photo and returns
  // text only (the file isn't kept). The owner edits the draft, then appends it.
  const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // server FILE_LIMITS.maxBytes
  // Claude's largest useful image edge; bigger photos only cost upload time.
  const MAX_IMAGE_EDGE = 2576;
  let transcribing = $state(false);
  let fileError = $state<string | null>(null);
  let fileDraft = $state<{ name: string; text: string; truncated: boolean; capKB: number } | null>(null);

  // Reload from scratch whenever agentKey changes — sibling viewer pattern
  // (ChatLog.svelte) does the same.
  $effect(() => {
    importUrl = siteUrl ? bareHost(siteUrl) : agentKey;
    importError = null;
    importNote = null;
    fileError = null;
    fileDraft = null;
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
        config: PromptConfig;
        importPending?: boolean;
      };
      const next = pick(json.config);
      loaded = next;
      form = clone(next);
      if (siteUrl && (json.importPending || autoImports.has(agentKey))) {
        void runAutoImport(siteUrl);
      }
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      loading = false;
    }
  }

  function clone<T>(v: T): T {
    return JSON.parse(JSON.stringify(v)) as T;
  }

  function pick(c: PromptConfig): PromptConfig {
    return {
      agentKey: c.agentKey,
      name: c.name,
      businessDescription: c.businessDescription,
      fallbackInstruction: c.fallbackInstruction,
      instructions: c.instructions,
      knowledge: c.knowledge,
      starterPrompts: c.starterPrompts,
      bookingUrl: c.bookingUrl,
      leadEmail: c.leadEmail,
      contactFormUrl: c.contactFormUrl,
    };
  }

  function bareHost(url: string): string {
    try {
      return new URL(url).host.replace(/^www\./, "");
    } catch {
      return url;
    }
  }

  type ImportResult = {
    name?: string | null;
    businessDescription?: string | null;
    knowledge?: string;
    pagesCrawled?: string[];
    filesRead?: string[];
    truncated?: boolean;
  };

  function importSummary(data: ImportResult): string {
    const n = data.pagesCrawled?.length ?? 0;
    const f = data.filesRead?.length ?? 0;
    const files = f ? ` and ${f} linked file${f === 1 ? "" : "s"} (menus, PDFs)` : "";
    return `${n} page${n === 1 ? "" : "s"} of your site${files}`;
  }

  // First visit after the plugin connects: crawl the site and save the result
  // (apply: true), then rebind the form to the saved config. Runs in the
  // browser because a crawl can outlast PHP and proxy timeouts.
  let autoImporting = $state(false);
  let autoImportElapsed = $state(0);

  function autoImportFailed(reason: string): string {
    return `We couldn't read your site automatically (${reason.replace(/\.$/, "")}). You can fill in the fields below yourself, or try Import again.`;
  }

  async function runAutoImport(url: string) {
    if (autoImporting) return;
    autoImporting = true;
    importError = null;
    importNote = null;
    const started = Date.now();
    autoImportElapsed = 0;
    const timer = setInterval(() => {
      autoImportElapsed = Math.round((Date.now() - started) / 1000);
    }, 1000);
    const key = agentKey;
    let pending = autoImports.get(key);
    if (!pending) {
      pending = api.fetch(agentPath(key, "/import-from-url"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url, apply: true }),
      });
      autoImports.set(key, pending);
      void pending.catch(() => {}).finally(() => autoImports.delete(key));
    }
    try {
      // clone(): a remounted instance may read the same Response again.
      const res = (await pending).clone();
      if (key !== agentKey) return;
      if (!res.ok) {
        importError = autoImportFailed((await readError(res)).error);
        return;
      }
      const data = (await res.json()) as ImportResult & {
        config?: PromptConfig;
        applied?: boolean;
      };
      // Another tab, or an edit to knowledge, already cleared the flag, so
      // nothing was written: show whatever is saved now.
      if (data.applied === false) {
        autoImporting = false;
        await load();
        return;
      }
      if (data.config) {
        const next = pick(data.config);
        loaded = next;
        form = clone(next);
      }
      importNote = `We read ${importSummary(data)} and saved what your bot learned below. Check it over and fix anything that's off.`;
      onChanged?.();
    } catch (e) {
      importError = autoImportFailed(e instanceof Error ? e.message : String(e));
    } finally {
      clearInterval(timer);
      autoImporting = false;
    }
  }

  // Crawl the agent's own site and draft name / description / knowledge. The
  // server returns a draft only — we pre-fill the form (leaving it dirty) so
  // the customer reviews and saves. Identity fields fill only when empty so we
  // never clobber what they typed; knowledge replacement is confirmed.
  async function importFromSite() {
    if (!form || importing) return;
    const url = importUrl.trim();
    if (!url) {
      importError = "Enter your website URL first.";
      return;
    }
    importing = true;
    importError = null;
    importNote = null;
    try {
      const res = await api.fetch(agentPath(agentKey, "/import-from-url"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url }),
      });
      const data = (await res.json().catch(() => ({}))) as ImportResult & {
        error?: string;
      };
      if (!res.ok) {
        importError = data.error ?? `HTTP ${res.status}`;
        return;
      }
      if (data.name && !form.name?.trim()) form.name = data.name;
      if (data.businessDescription && !form.businessDescription?.trim()) {
        form.businessDescription = data.businessDescription;
      }
      const hasKnowledge = !!form.knowledge?.trim();
      if (
        data.knowledge &&
        (!hasKnowledge ||
          confirm(
            "Replace your current knowledge with the version imported from your site?",
          ))
      ) {
        form.knowledge = data.knowledge;
      }
      importNote =
        `Drafted from ${importSummary(data)}. Review the fields below, then click Save.` +
        (data.truncated ? " (Trimmed to fit your plan's knowledge limit.)" : "");
      toast("Draft ready — review and save.");
    } catch (e) {
      importError = e instanceof Error ? e.message : String(e);
    } finally {
      importing = false;
    }
  }

  // Photos straight off a phone run 5-10 MB; resize to the edge Claude reads
  // at and re-encode as JPEG. PDFs go up untouched.
  async function prepareUpload(file: File): Promise<Blob> {
    if (isPdfFile(file)) return file;
    let bmp: ImageBitmap;
    try {
      bmp = await createImageBitmap(file);
    } catch {
      throw new Error("We can't open that image here. Save it as a JPG or PNG and try again.");
    }
    const scale = Math.min(1, MAX_IMAGE_EDGE / Math.max(bmp.width, bmp.height));
    const keepAsIs =
      scale === 1 &&
      file.size <= 4 * 1024 * 1024 &&
      ["image/jpeg", "image/png", "image/webp"].includes(file.type);
    if (keepAsIs) {
      bmp.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * scale);
    canvas.height = Math.round(bmp.height * scale);
    const ctx = canvas.getContext("2d")!;
    ctx.fillStyle = "#fff"; // JPEG has no alpha; transparent PNGs would go black
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
    bmp.close();
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.88));
    if (!blob) throw new Error("We couldn't process that image. Try a different file.");
    return blob;
  }

  function isPdfFile(file: File): boolean {
    return file.type === "application/pdf" || /\.pdf$/i.test(file.name);
  }

  async function onKnowledgeFile(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = input.files?.[0];
    input.value = ""; // re-picking the same file should fire onchange again
    if (!file || transcribing) return;
    fileError = null;
    const isPdf = isPdfFile(file);
    if (!isPdf && !file.type.startsWith("image/")) {
      fileError = "Upload a PDF or an image (JPG, PNG, or WebP).";
      return;
    }
    if (isPdf && file.size > MAX_UPLOAD_BYTES) {
      fileError = `That PDF is ${(file.size / 1048576).toFixed(1)} MB. The limit is 10 MB.`;
      return;
    }
    transcribing = true;
    try {
      const blob = await prepareUpload(file);
      const body = new FormData();
      body.append("file", blob, file.name);
      const res = await api.fetch(agentPath(agentKey, "/transcribe-file"), {
        method: "POST",
        body,
      });
      const data = (await res.json().catch(() => ({}))) as {
        text?: string;
        truncated?: boolean;
        knowledgeCapKB?: number;
        error?: string;
      };
      if (!res.ok || !data.text) {
        fileError = data.error ?? `HTTP ${res.status}`;
        return;
      }
      fileDraft = {
        name: file.name,
        text: data.text,
        truncated: !!data.truncated,
        capKB: data.knowledgeCapKB ?? 0,
      };
    } catch (e) {
      fileError = e instanceof Error ? e.message : String(e);
    } finally {
      transcribing = false;
    }
  }

  const utf8 = new TextEncoder();
  // Knowledge size in KB if the draft were appended now (what the PATCH cap checks).
  let draftTotalKB = $derived.by(() => {
    if (!fileDraft || !form) return 0;
    const joined = `${form.knowledge?.trim() ?? ""}\n\n${fileDraft.text.trim()}`;
    return utf8.encode(joined).length / 1024;
  });

  function addDraftToKnowledge() {
    if (!fileDraft || !form) return;
    const current = form.knowledge?.trimEnd() ?? "";
    form.knowledge = (current ? `${current}\n\n` : "") + fileDraft.text.trim();
    fileDraft = null;
    toast("Added to knowledge. Click Save to keep it.");
  }

  // Diff form against loaded to produce the PATCH body. Only fields that
  // actually changed are included so the server doesn't bump updated_at on
  // a no-op save.
  function buildPatch(): Record<string, unknown> {
    if (!loaded || !form) return {};
    const patch: Record<string, unknown> = {};
    const keys: (keyof PromptConfig)[] = [
      "name", "businessDescription", "fallbackInstruction",
      "instructions", "knowledge", "starterPrompts", "bookingUrl", "leadEmail",
      "contactFormUrl",
    ];
    for (const k of keys) {
      if (JSON.stringify(loaded[k]) !== JSON.stringify(form[k])) {
        patch[k] = form[k];
      }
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
        config: PromptConfig;
        linkWarnings?: { url: string; reason: string }[];
      };
      linkWarnings = next.linkWarnings ?? [];
      const merged = pick(next.config);
      loaded = merged;
      form = clone(merged);
      toast("Saved.");
      onChanged?.();
    } catch (e) {
      error = e instanceof Error ? e.message : String(e);
    } finally {
      saving = false;
    }
  }

  function reset() {
    if (!loaded) return;
    form = clone(loaded);
    error = null;
    linkWarnings = [];
  }

  function addStarter() {
    if (!form) return;
    form.starterPrompts = [...form.starterPrompts, { q: "" }];
  }

  function removeStarter(i: number) {
    if (!form) return;
    form.starterPrompts = form.starterPrompts.filter((_, j) => j !== i);
  }
</script>

{#if loading}
  <div class="muted">Loading…</div>
{:else if error && !loaded}
  <div class="banner error">{error}</div>
{:else if autoImporting}
  <div class="auto-import" role="status">
    <span class="spinner" aria-hidden="true"></span>
    <div>
      <h2>Reading your site…</h2>
      <p>
        We're reading the key pages of {importUrl} and writing down what your
        bot should know. This usually takes about a minute. You can switch tabs
        while it works.
      </p>
      <p class="hint">{autoImportElapsed}s</p>
    </div>
  </div>
{:else if form && loaded}
  {#if error}
    <div class="banner error">{error}</div>
  {/if}
  {#if linkWarnings.length > 0}
    <div class="banner">
      Saved, but {linkWarnings.length === 1 ? "a link" : `${linkWarnings.length} links`}
      in your text {linkWarnings.length === 1 ? "looks" : "look"} dead — the bot
      will send {linkWarnings.length === 1 ? "it" : "them"} to visitors as-is:
      <ul class="link-warnings">
        {#each linkWarnings as w (w.url)}
          <li><a href={w.url} target="_blank" rel="noreferrer">{w.url}</a> {w.reason}</li>
        {/each}
      </ul>
    </div>
  {/if}

  <section>
    {#if !preview}
    <div class="import-panel">
      <div class="import-head">
        <h2>Build from your website</h2>
        <p>
          Paste your site URL and we'll read your key pages (services, about,
          contact, FAQ) plus any linked menus or price lists, then draft the
          fields below. Blog posts and product listings are skipped. You can
          edit everything before saving.
        </p>
      </div>
      {#if importError}
        <div class="banner error">{importError}</div>
      {/if}
      {#if importNote}
        <div class="banner">{importNote}</div>
      {/if}
      <div class="import-row">
        <input
          type="text"
          bind:value={importUrl}
          placeholder="yourbusiness.com"
          disabled={importing}
          autocapitalize="off"
          autocomplete="off"
          spellcheck="false"
        />
        <button
          type="button"
          class="secondary"
          onclick={importFromSite}
          disabled={importing}
        >
          {importing ? "Reading your site…" : "Import"}
        </button>
      </div>
    </div>

    <div class="import-panel">
      <div class="import-head">
        <h2>Add a menu or price list</h2>
        <p>
          Upload a PDF or a photo of your menu, price list, or brochure. We'll
          turn it into text you can edit, then add it to your knowledge. The
          file itself isn't kept.
        </p>
      </div>
      {#if fileError}
        <div class="banner error">{fileError}</div>
      {/if}
      {#if !fileDraft}
        <label class="upload-btn" class:disabled={transcribing}>
          {transcribing ? "Reading your file…" : "Choose a file"}
          <input
            type="file"
            accept="application/pdf,image/*"
            onchange={onKnowledgeFile}
            disabled={transcribing}
          />
        </label>
        <p class="hint">A PDF up to 10 MB and 20 pages, or a JPG, PNG, or WebP image.</p>
      {:else}
        <label class="file-draft">
          <span>Text from {fileDraft.name}. Check the prices before adding it.</span>
          <textarea class="knowledge" rows="14" bind:value={fileDraft.text}></textarea>
        </label>
        {#if fileDraft.truncated}
          <p class="hint">This file was long, so the end was cut off. Upload the rest separately.</p>
        {/if}
        {#if fileDraft.capKB}
          <p class="hint" class:over={draftTotalKB > fileDraft.capKB}>
            With this added, your knowledge is {draftTotalKB.toFixed(1)} KB of your
            {fileDraft.capKB} KB limit.{draftTotalKB > fileDraft.capKB
              ? " Trim it down before saving."
              : ""}
          </p>
        {/if}
        <div class="draft-actions">
          <button type="button" onclick={addDraftToKnowledge}>Add to knowledge</button>
          <button type="button" class="secondary" onclick={() => (fileDraft = null)}>Discard</button>
        </div>
      {/if}
    </div>
    {/if}

    <div class="prompt-grid">
      <label class="prompt-row">
        <span class="prefix">You're an AI agent on the website of:</span>
        <input
          type="text"
          value={form.name ?? ""}
          oninput={(e) => (form!.name = (e.currentTarget as HTMLInputElement).value || null)}
          placeholder="Acme Contracting"
        />
      </label>
      <label class="prompt-row">
        <span class="prefix">They are:</span>
        <textarea
          rows="3"
          maxlength="200"
          style="resize: none"
          bind:value={form.businessDescription}
          placeholder="a residential remodeling contractor in Portland, Oregon"
        ></textarea>
      </label>
      <label class="prompt-row">
        <span class="prefix">When you don't know an answer,</span>
        <textarea
          rows="2"
          value={form.fallbackInstruction ?? ""}
          oninput={(e) => (form!.fallbackInstruction = (e.currentTarget as HTMLTextAreaElement).value)}
          placeholder="ask the visitor to visit example.com/contact/, call 707-505-0123 or email hi@example.com."
        ></textarea>
      </label>
      <label class="prompt-row">
        <span class="prefix">Here's what you know about them:</span>
        <textarea
          class="knowledge"
          rows="20"
          value={form.knowledge ?? ""}
          oninput={(e) => (form!.knowledge = (e.currentTarget as HTMLTextAreaElement).value)}
          placeholder="# Services&#10;# Locations&#10;# Hours&#10;# FAQs"
        ></textarea>
      </label>
      <div class="prompt-row">
        <span class="prefix">Default rules (Always applied):</span>
        <ul class="defaults">
          <li>For off-topic questions, politely decline and offer to help with {form.name?.trim() || "the business"} questions instead.</li>
        </ul>
      </div>
      <label class="prompt-row">
        <span class="prefix">Other rules to follow (Optional):</span>
        <textarea
          rows="6"
          value={form.instructions ?? ""}
          oninput={(e) => (form!.instructions = (e.currentTarget as HTMLTextAreaElement).value)}
          placeholder="Don't quote specific prices — always offer to send a free written estimate instead."
        ></textarea>
      </label>
    </div>
  </section>

  <section>
    <h2>Suggested questions</h2>
    <p>
      Shown as clickable suggestions when a visitor first opens the chat. If
      you fill in a pre-written answer or pick a form to show, clicking the
      question answers instantly instead of asking the AI.
    </p>
    {#each form.starterPrompts as starter, i (i)}
      <div class="starter">
        <div class="starter-fields">
          <input
            type="text"
            placeholder="Question"
            value={starter.q}
            oninput={(e) => (form!.starterPrompts[i]!.q = (e.currentTarget as HTMLInputElement).value)}
          />
          <textarea
            rows="2"
            placeholder={starter.widget
              ? "Line shown above it (optional) — leave empty for a default line."
              : "Pre-written answer (optional) — leave empty to let the bot answer."}
            value={starter.a ?? ""}
            oninput={(e) => {
              const v = (e.currentTarget as HTMLTextAreaElement).value;
              if (v) form!.starterPrompts[i]!.a = v;
              else delete form!.starterPrompts[i]!.a;
              form!.starterPrompts = [...form!.starterPrompts];
            }}
          ></textarea>
          <label class="starter-widget">
            Also show
            <select
              value={starter.widget ?? ""}
              onchange={(e) => {
                const v = (e.currentTarget as HTMLSelectElement).value;
                if (v) form!.starterPrompts[i]!.widget = v;
                else delete form!.starterPrompts[i]!.widget;
                form!.starterPrompts = [...form!.starterPrompts];
              }}
            >
              <option value="">Nothing</option>
              {#if starter.widget && !KNOWN_WIDGETS.includes(starter.widget)}
                <option value={starter.widget}>{starter.widget}</option>
              {/if}
              <option value="contact" disabled={!form.leadEmail && !form.contactFormUrl && starter.widget !== "contact"}>
                Contact form{form.leadEmail || form.contactFormUrl ? "" : " (add a lead email below)"}
              </option>
              <option value="booking" disabled={!form.bookingUrl && starter.widget !== "booking"}>
                Booking calendar{form.bookingUrl ? "" : " (add a booking link below)"}
              </option>
            </select>
          </label>
        </div>
        <button type="button" class="link" onclick={() => removeStarter(i)}>Remove</button>
      </div>
    {/each}
    <button type="button" class="secondary" onclick={addStarter}>+ Add question</button>
  </section>

  <section>
    <h2>Booking calendar</h2>
    <p>
      Paste your Calendly or Routemize scheduling link and the bot can open your calendar
      right in the chat when a visitor wants to book. Leave it empty to turn
      this off.
    </p>
    <input
      type="url"
      class="booking-url"
      value={form.bookingUrl ?? ""}
      oninput={(e) => (form!.bookingUrl = (e.currentTarget as HTMLInputElement).value.trim() || null)}
      placeholder="https://calendly.com/your-name/30min"
      autocapitalize="off"
      autocomplete="off"
      spellcheck="false"
    />
  </section>

  {#if !preview}
  <section>
    <h2>Contact requests</h2>
    <p>
      When a visitor wants someone to get back to them, the bot shows a short
      contact form in the chat and emails what they send to the addresses
      below. Separate up to 5 addresses with commas. Leave it empty to turn
      the form off.
    </p>
    <label>
      Lead notifications go to
      <input
        type="text"
        class="booking-url"
        value={form.leadEmail ?? ""}
        oninput={(e) => (form!.leadEmail = (e.currentTarget as HTMLInputElement).value.trim() || null)}
        placeholder="you@yourbusiness.com"
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
      />
    </label>
    <label>
      Or use your own Zoho form
      <input
        type="url"
        class="booking-url"
        value={form.contactFormUrl ?? ""}
        oninput={(e) => (form!.contactFormUrl = (e.currentTarget as HTMLInputElement).value.trim() || null)}
        placeholder="https://forms.zohopublic.com/..."
        autocapitalize="off"
        autocomplete="off"
        spellcheck="false"
      />
    </label>
    <p class="hint">
      Paste your Zoho Forms public link and the chat opens that form instead,
      so requests land in Zoho. Lead emails above aren't sent while it's set.
    </p>
  </section>
  {/if}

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
{/if}

<style>
  .auto-import {
    display: flex;
    align-items: start;
    gap: 1rem;
    padding: 1.5rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--clr-base-2);

    h2 { margin-block: 0 0.25rem; }
    p { margin-block: 0; }
    .hint { margin-block-start: 0.5rem; }
  }
  .spinner {
    flex-shrink: 0;
    inline-size: 1.5rem;
    block-size: 1.5rem;
    margin-block-start: 0.125rem;
    border: 3px solid var(--clr-base-3);
    border-block-start-color: var(--clr-accent-1);
    border-radius: 50%;
    animation: spin 0.9s linear infinite;
  }
  @keyframes spin {
    to { transform: rotate(360deg); }
  }
  .link-warnings {
    margin-block: 0.5rem 0;
    padding-inline-start: 1.25rem;

    & a { color: inherit; }
  }
  .import-panel {
    margin-block-end: 1.5rem;
    padding: 1rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    background: var(--clr-base-2);
  }
  .import-head h2 {
    margin: 0 0 0.25rem;
    font-size: 1rem;
  }
  .import-head p {
    margin: 0 0 0.75rem;
    color: var(--clr-contrast-3);
    font-size: 0.875rem;
  }
  .import-row {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
  .import-row input {
    flex: 999 1 16rem;
    min-width: 0;
    background: var(--clr-field);
    border: 1px solid var(--clr-base-3);
    border-radius: .25rem;
    padding-inline: .75rem;
  }
  .import-row button {
    flex: 1 1 auto;
    white-space: nowrap;
    background: var(--clr-base);
  }

  .upload-btn {
    display: inline-flex;
    align-items: center;
    padding: 0.5rem 1rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.375rem;
    background: var(--clr-base);
    color: var(--clr-contrast);
    cursor: pointer;

    &:hover { background: var(--clr-base-2); }
    &.disabled { opacity: 0.6; pointer-events: none; }

    input { display: none; }
  }
  .import-panel .hint {
    margin-block: 0.5rem 0;

    &.over { color: var(--clr-danger-contrast); }
  }
  .file-draft {
    gap: 0.25rem;
    font-size: 0.875rem;

    textarea { background: var(--clr-field); }
  }
  .draft-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    margin-block-start: 0.75rem;

    button.secondary { background: var(--clr-base); }
  }

  .prompt-grid {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  /* Each row is a flex switcher: prefix + input sit side-by-side when there's
     room, wrap to two stacked full-width rows when the container is too narrow.
     The competing flex-grow values (1 vs 999) mean the input takes essentially
     all the slack when side-by-side, but both fill 100% of their line when
     wrapped. No media queries needed. */
  .prompt-row {
    /* .prompt-row is a <label>, and the global label rule in app.css sets
       flex-direction: column. Override explicitly so flex-basis sizes the
       main axis (width) and wrapping happens in the inline direction. */
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    column-gap: .75rem;
    row-gap: .25rem;
    align-items: start;

    .prefix {
      flex: 1 1 14.25rem;
      max-width: 100%;
      padding-block-start: .25rem;
      color: var(--clr-contrast);
      font-size: 0.875rem;
    }

    > input,
    > textarea {
      flex: 999 1 16rem;
      min-width: 0;
    }
  }

  textarea.knowledge {
    font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
    font-size: 0.875rem;
    min-height: 24em;
  }

  /* Read-only "Always applied" list. Flex sizing matches the inputs above
     so it lines up with the field column, but no border/background — it's
     a note, not a field. */
  .defaults {
    flex: 999 1 16rem;
    min-width: 0;
    margin: 0;
    padding: .25rem 0 .25rem 1.125rem;
    color: var(--clr-contrast-3);
    font-size: 0.875rem;
    list-style: disc;
  }

  .starter {
    display: flex;
    gap: 0.5rem;
    padding: 0.5rem;
    border: 1px solid var(--clr-base-3);
    border-radius: 0.375rem;
    margin-block-end: .75rem;
  }

  .booking-url { inline-size: 100%; }

  .starter-widget {
    flex-direction: row;
    align-items: center;
    gap: 0.5rem;
    white-space: nowrap;
  }
  .starter-widget select {
    width: auto;
  }

  .starter-fields {
    display: flex;
    flex-direction: column;
    gap: 0.375rem;
    flex: 1;
    min-width: 0;
  }
</style>

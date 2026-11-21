<script lang="ts">
  // Chat log viewer for a single agent. App.svelte renders this
  // once the user picks an agent from the list; `onBack` clears the selection
  // so the list view re-appears.
  import { untrack } from "svelte";
  import { agentPath, downloadFile, readError, useApi } from "./api";
  import { iconHref } from "./icon";
  // Reuse the embed's renderer so the dashboard view of an assistant turn
  // matches exactly what the visitor saw (bold, italics, links, bullets).
  // User turns stay plain text — dialog.ts treats them the same way.
  import { renderMarkdown } from "../../client/src/markdown";

  type Props = {
    agentKey: string;
    agentName: string;
    onBack: () => void;
    // App.svelte renders a shared back/title bar above the tab strip, so the
    // viewer suppresses its own header when nested under tabs. Standalone use
    // still gets the full header.
    hideHeader?: boolean;
    // Conversation to open on mount (deep link), and a callback so the
    // parent can mirror the selection into the URL.
    openId?: string | null;
    onSelect?: (id: string | null) => void;
  };
  let { agentKey, agentName, onBack, hideHeader = false, openId = null, onSelect }: Props = $props();
  const api = useApi();
  // Opened once, after the first list load (which clears the selection).
  // Fetched by id, so it opens even when it's outside the default range.
  let pendingOpenId = untrack(() => openId);
  // Later openId changes (back/forward, a pasted link) while mounted.
  let lastOpenId = pendingOpenId;
  $effect(() => {
    const id = openId;
    if (id === lastOpenId) return;
    lastOpenId = id;
    if (id && id !== untrack(() => selectedId)) void selectConversation(id);
  });

  type Range =
    | "today"
    | "yesterday"
    | "7d"
    | "30d"
    | "thisMonth"
    | "lastMonth"
    | "2mo"
    | "3mo";
  type ConversationListItem = {
    id: string;
    startedAt: number;
    lastMessageAt: number;
    messageCount: number;
    country: string | null;
    firstPageUrl: string | null;
    firstUserMessage: string;
    // Topic of the first visitor message; null for pre-backfill / unclassified.
    firstUserTag: string | null;
    hasLead: boolean;
  };
  type TranscriptMessage = {
    role: "user" | "assistant";
    content: string;
    // Topic tag (visitor messages only). tagDetail is the free-form label set
    // only when tag === "other". Both null on assistant turns / unclassified.
    tag: string | null;
    tagDetail: string | null;
    createdAt: number;
  };
  type TranscriptResponse = {
    messages: TranscriptMessage[];
    firstPageUrl: string | null;
    city: string | null;
    region: string | null;
    country: string | null;
  };

  let range = $state<Range>("7d");
  // "" = all topics. Mirrors the closed taxonomy in server/src/lib/tagging.ts —
  // kept as a plain list here to avoid importing server code into the browser
  // bundle. Update both together if the taxonomy changes.
  const TAGS = [
    "pricing",
    "hours",
    "location",
    "booking",
    "reschedule-cancel",
    "services",
    "products",
    "policies",
    "contact-human",
    "complaint",
    "hiring",
    "other",
  ];
  let tagFilter = $state<string>("");
  let items = $state<ConversationListItem[]>([]);
  let nextCursor = $state<string | null>(null);
  let loading = $state(false);
  // Two independent error slots so a failed transcript fetch doesn't wipe a
  // list-load error and vice versa.
  let listError = $state<string | null>(null);
  let transcriptError = $state<string | null>(null);
  let selectedId = $state<string | null>(null);
  let selectedMessages = $state<TranscriptMessage[] | null>(null);
  let selectedFirstPageUrl = $state<string | null>(null);
  // Bot replies link site-relative paths (/contact/); resolve them against
  // the site the chat ran on, not app.chatporch.com.
  let siteOrigin = $derived.by(() => {
    try {
      if (selectedFirstPageUrl) return new URL(selectedFirstPageUrl).origin;
    } catch {
      /* malformed stored URL: fall back to the agent's apex */
    }
    return `https://${agentKey}`;
  });
  let selectedLocation = $state<string | null>(null);
  let selectedLoading = $state(false);
  let totals = $state<{ conversations: number; messages: number } | null>(null);
  // Top-topics rollup. Range-aware and independent of the tag filter: clicking
  // a topic sets tagFilter for the list below, but the rollup keeps showing the
  // whole range so it stays an overview.
  let topics = $state<{ tag: string; count: number }[]>([]);
  let otherDetails = $state<{ detail: string; count: number }[]>([]);
  let topicsTotal = $state(0);
  let showOtherDetails = $state(false);
  let topicsGen = 0;
  let transcriptCol: HTMLDivElement | undefined = $state();
  // Monotonic counters tag every fetch so a slower in-flight request's
  // response is discarded once a newer one has been issued. Fixes two stale-
  // fetch races: fast range-chip switches and fast conversation clicks.
  let listGen = 0;
  let transcriptGen = 0;

  // Refetch from scratch whenever the selected agent or range changes. Reads
  // agentKey + range synchronously so Svelte 5 tracks them as the effect's
  // dependencies; writes to items/nextCursor happen inside the async load
  // and aren't tracked, so no re-run loops.
  $effect(() => {
    agentKey;
    range;
    tagFilter;
    void loadFirstPage().then(() => {
      if (!pendingOpenId) return;
      const id = pendingOpenId;
      pendingOpenId = null;
      void selectConversation(id);
    });
  });

  // Topics depend on agent + range only (NOT tagFilter) — the rollup is the
  // overview; clicking one of its rows is what drives the list's filter.
  $effect(() => {
    agentKey;
    range;
    void loadTopics();
  });

  async function loadFirstPage() {
    items = [];
    nextCursor = null;
    // untrack: this runs inside the list effect, and tracking selectedId
    // would re-run the effect (and clear the selection) on every click.
    if (untrack(() => selectedId)) onSelect?.(null);
    selectedId = null;
    selectedMessages = null;
    selectedFirstPageUrl = null;
    selectedLocation = null;
    transcriptError = null;
    totals = null;
    await fetchPage(null);
  }

  // Re-fetches the current list view without dropping the user's selected
  // transcript — they're often mid-read when checking for new conversations.
  // Passes `fresh=1` so the server skips its 60s totals cache, which would
  // otherwise return a stale count alongside the freshly-fetched rows.
  async function refresh() {
    if (loading) return;
    items = [];
    nextCursor = null;
    totals = null;
    void loadTopics({ fresh: true });
    await fetchPage(null, { fresh: true });
  }

  async function loadMore() {
    if (!nextCursor || loading) return;
    await fetchPage(nextCursor);
  }

  async function loadTopics(opts: { fresh?: boolean } = {}) {
    const myGen = ++topicsGen;
    showOtherDetails = false;
    try {
      const { since, until } = rangeWindow(range);
      const q = new URLSearchParams({ since: String(since), until: String(until) });
      if (opts.fresh) q.set("fresh", "1");
      const res = await api.fetch(agentPath(agentKey, `/topics?${q}`));
      if (myGen !== topicsGen) return;
      if (!res.ok) {
        topics = [];
        otherDetails = [];
        topicsTotal = 0;
        return;
      }
      const json = (await res.json()) as {
        topics: { tag: string; count: number }[];
        otherDetails: { detail: string; count: number }[];
        total: number;
      };
      if (myGen !== topicsGen) return;
      topics = json.topics ?? [];
      otherDetails = json.otherDetails ?? [];
      topicsTotal = json.total ?? 0;
    } catch {
      if (myGen !== topicsGen) return;
      topics = [];
      otherDetails = [];
      topicsTotal = 0;
    }
  }

  // Clicking a topic row toggles the list's tag filter (click the active one
  // again to clear it).
  function pickTopic(tag: string) {
    tagFilter = tagFilter === tag ? "" : tag;
  }
  // Bars are scaled to the largest topic (topics arrive sorted desc); the
  // count column shows share of all tagged messages.
  const topicMax = $derived(topics[0]?.count ?? 1);
  function topicPct(count: number): number {
    return topicsTotal > 0 ? Math.round((count / topicsTotal) * 100) : 0;
  }

  async function fetchPage(
    cursor: string | null,
    opts: { fresh?: boolean } = {},
  ) {
    const myGen = ++listGen;
    loading = true;
    listError = null;
    try {
      const { since, until } = rangeWindow(range);
      const q = new URLSearchParams({
        since: String(since),
        until: String(until),
      });
      if (cursor) q.set("cursor", cursor);
      if (opts.fresh) q.set("fresh", "1");
      if (tagFilter) q.set("tag", tagFilter);
      const res = await api.fetch(agentPath(agentKey, `/conversations?${q}`));
      // A newer fetch superseded us — drop the response on the floor so we
      // don't clobber the newer load's state.
      if (myGen !== listGen) return;
      if (!res.ok) {
        listError = (await readError(res)).error;
        return;
      }
      const json = (await res.json()) as {
        items: ConversationListItem[];
        nextCursor: string | null;
        totals: { conversations: number; messages: number } | null;
      };
      if (myGen !== listGen) return;
      items = [...items, ...json.items];
      nextCursor = json.nextCursor;
      if (json.totals) totals = json.totals;
    } catch (e) {
      if (myGen !== listGen) return;
      listError = e instanceof Error ? e.message : String(e);
    } finally {
      if (myGen === listGen) loading = false;
    }
  }

  async function selectConversation(id: string) {
    if (selectedId === id) return;
    const myGen = ++transcriptGen;
    selectedId = id;
    onSelect?.(id);
    selectedMessages = null;
    selectedFirstPageUrl = null;
    selectedLocation = null;
    transcriptError = null;
    selectedLoading = true;
    // When the layout is wrapped to a single column (narrow viewports), the
    // transcript col sits below the list. `block: 'nearest'` scrolls it into
    // view only when it isn't already visible — no-op on wide screens.
    queueMicrotask(() =>
      transcriptCol?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
    );
    try {
      const res = await api.fetch(
        agentPath(agentKey, `/conversations/${encodeURIComponent(id)}`),
      );
      if (myGen !== transcriptGen) return;
      if (!res.ok) {
        transcriptError = `Couldn't load transcript (${res.status})`;
        return;
      }
      const json = (await res.json()) as TranscriptResponse;
      if (myGen !== transcriptGen) return;
      selectedMessages = json.messages;
      selectedFirstPageUrl = json.firstPageUrl;
      selectedLocation = formatLocation(json.city, json.region, json.country);
    } catch (e) {
      if (myGen !== transcriptGen) return;
      transcriptError = e instanceof Error ? e.message : String(e);
    } finally {
      if (myGen === transcriptGen) selectedLoading = false;
    }
  }

  function formatDate(ts: number): string {
    return new Date(ts).toLocaleString();
  }

  // Compact display for the entry-page chip in each row — just the pathname,
  // since the host is usually obvious from the agent. URL is already stored
  // sanitized (origin + pathname only). Falls back to the raw value on parse
  // fail so something is shown even for legacy oddities.
  function pagePath(url: string | null): string | null {
    if (!url) return null;
    try {
      const u = new URL(url);
      return u.pathname || "/";
    } catch {
      return url;
    }
  }

  // Display version of the full URL for the transcript header — strips the
  // scheme and a leading `www.` so the visible text reads as e.g.
  // `example.com/pricing` rather than `https://www.example.com/pricing`. The
  // anchor's href still uses the full URL so the link works as expected.
  function displayUrl(url: string): string {
    return url.replace(/^https?:\/\//, "").replace(/^www\./, "");
  }

  // Join the non-empty geo fields with commas. Older conversations (pre-0026)
  // only have country; cron / test contexts have nothing — returns null then
  // so the caller can drop the chip entirely.
  function formatLocation(
    city: string | null,
    region: string | null,
    country: string | null,
  ): string | null {
    const parts = [city, region, country].filter(
      (s): s is string => !!s && s.length > 0,
    );
    return parts.length ? parts.join(", ") : null;
  }

  // Chip text for a tagged user message: the tag, plus the free-form detail
  // when the tag is the "other" catch-all (e.g. "other: cats").
  function tagLabel(tag: string | null, detail: string | null): string | null {
    if (!tag) return null;
    return tag === "other" && detail ? `other: ${detail}` : tag;
  }

  const ranges: { value: Range; label: string }[] = [
    { value: "today", label: "Today" },
    { value: "yesterday", label: "Yesterday" },
    { value: "7d", label: "Last 7 days" },
    { value: "30d", label: "Last 30 days" },
    { value: "thisMonth", label: "This month" },
    { value: "lastMonth", label: "Last month" },
    { value: "2mo", label: "Last 2 months" },
    { value: "3mo", label: "Last 3 months" },
  ];

  const DAY_MS = 24 * 60 * 60 * 1000;
  // Keep in step with the server's CSV_MAX_WINDOW_MS in admin.ts.
  const CSV_MAX_WINDOW_MS = 31 * DAY_MS;

  // Calendar ranges (today / yesterday / this-month / last-month) are computed
  // in the viewer's local timezone — "Today" would feel wrong if it actually
  // meant UTC's today for someone in PT. Rolling ranges (Nd / Nmo) are plain
  // wall-clock offsets from now.
  function rangeWindow(r: Range): { since: number; until: number } {
    const now = Date.now();
    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);
    const startOfTodayMs = startOfToday.getTime();
    switch (r) {
      case "today":
        return { since: startOfTodayMs, until: now };
      case "yesterday":
        return { since: startOfTodayMs - DAY_MS, until: startOfTodayMs };
      case "7d":
        return { since: now - 7 * DAY_MS, until: now };
      case "30d":
        return { since: now - 30 * DAY_MS, until: now };
      case "thisMonth": {
        const d = new Date();
        d.setDate(1);
        d.setHours(0, 0, 0, 0);
        return { since: d.getTime(), until: now };
      }
      case "lastMonth": {
        const start = new Date();
        start.setDate(1);
        start.setHours(0, 0, 0, 0);
        const end = start.getTime();
        start.setMonth(start.getMonth() - 1);
        return { since: start.getTime(), until: end };
      }
      case "2mo":
        return { since: now - 60 * DAY_MS, until: now };
      case "3mo":
        return { since: now - 90 * DAY_MS, until: now };
    }
  }

  function csvEnabled(r: Range): boolean {
    const { since, until } = rangeWindow(r);
    return until - since <= CSV_MAX_WINDOW_MS;
  }

  // fetch → blob rather than <a href>: the WordPress bundle authenticates
  // with a Bearer token, which a plain link can't send.
  let downloading = $state(false);
  async function downloadCsv() {
    if (downloading) return;
    const { since, until } = rangeWindow(range);
    const q = new URLSearchParams({ since: String(since), until: String(until) });
    // Mirrors the server's filename, for when CORS hides Content-Disposition.
    const day = (ms: number) => new Date(ms).toISOString().slice(0, 10);
    const fallback = `${agentKey}-conversations-${day(since)}_to_${day(until)}.csv`;
    downloading = true;
    listError = null;
    try {
      await downloadFile(api, agentPath(agentKey, `/conversations.csv?${q}`), fallback);
    } catch (e) {
      listError = e instanceof Error ? e.message : String(e);
    } finally {
      downloading = false;
    }
  }
</script>

{#if !hideHeader}
  <header class="topbar">
    <button type="button" class="link" onclick={onBack}>← Back to agents</button>
    <h1 class="agent-title">
      {agentName}
      <span class="agent-key">{agentKey}</span>
    </h1>
  </header>
{/if}

<div class="controls">
  <div class="filters">
    <select class="range-select" aria-label="Date range" bind:value={range}>
      {#each ranges as r (r.value)}
        <option value={r.value}>{r.label}</option>
      {/each}
    </select>
    <select class="range-select" aria-label="Topic" bind:value={tagFilter}>
      <option value="">All topics</option>
      {#each TAGS as t (t)}
        <option value={t}>{t}</option>
      {/each}
    </select>
  </div>
  <div class="right-group">
    {#if totals && totals.conversations > 0}
      <div class="summary muted">
        {totals.conversations.toLocaleString()} {totals.conversations === 1 ? "conversation" : "conversations"}
        <span aria-hidden="true"> | </span>
        {totals.messages.toLocaleString()} {totals.messages === 1 ? "message" : "messages"}
      </div>
    {/if}
    <button
      type="button"
      class="icon-btn"
      onclick={refresh}
      disabled={loading}
      aria-label="Refresh"
      title="Refresh"
    >
      <svg class:spinning={loading} aria-hidden="true"
        ><use href={iconHref("refresh")} /></svg
      >
    </button>
    {#if csvEnabled(range)}
      <button
        type="button"
        class="icon-btn"
        onclick={downloadCsv}
        disabled={downloading}
        aria-label="Download CSV"
        title="Download CSV"
      >
        <svg aria-hidden="true"><use href={iconHref("download")} /></svg>
      </button>
    {:else}
      <span
        class="icon-btn icon-btn-disabled"
        aria-label="Download CSV (disabled)"
        title="CSV export is limited to a 31-day window. Pick a shorter range to download."
      >
        <svg aria-hidden="true"><use href={iconHref("download")} /></svg>
      </span>
    {/if}
  </div>
</div>

{#if listError}
  <div class="banner error">{listError}</div>
{/if}

{#if topicsTotal > 0}
  <div class="topics">
    <div class="topics-head muted">
      Top topics · {topicsTotal.toLocaleString()} tagged {topicsTotal === 1 ? "message" : "messages"}
    </div>
    <ul class="topics-list">
      {#each topics as t (t.tag)}
        <li>
          <button
            type="button"
            class="topic-row"
            class:active={tagFilter === t.tag}
            onclick={() => pickTopic(t.tag)}
            title={tagFilter === t.tag ? "Clear filter" : `Show only ${t.tag}`}
          >
            <span class="topic-name">{t.tag}</span>
            <span class="topic-bar">
              <span class="topic-fill" style="width:{(t.count / topicMax) * 100}%"></span>
            </span>
            <span class="topic-count">{topicPct(t.count)}% · {t.count}</span>
          </button>
        </li>
      {/each}
    </ul>
    {#if otherDetails.length > 0}
      <button
        type="button"
        class="link topics-toggle"
        onclick={() => (showOtherDetails = !showOtherDetails)}
      >
        {showOtherDetails ? "Hide" : "Show"} what's inside "other"
      </button>
      {#if showOtherDetails}
        <div class="other-details">
          {#each otherDetails as d (d.detail)}
            <span class="tag-chip">{d.detail} · {d.count}</span>
          {/each}
        </div>
      {/if}
    {/if}
  </div>
{/if}

{#if items.length === 0 && !loading}
  <div class="banner">No conversations in this range yet.</div>
{:else}
  <div class="layout">
    <div class="list-col">
      <ul class="conversations">
        {#each items as item (item.id)}
          <li class:active={selectedId === item.id}>
            <button
              type="button"
              class="row"
              onclick={() => selectConversation(item.id)}
              aria-current={selectedId === item.id ? "true" : undefined}
            >
              <div class="row-preview">{item.firstUserMessage || "(empty)"}</div>
              <div class="row-meta">
                {#if item.hasLead}
                  <span class="tag-chip lead-chip">Lead</span>
                {/if}
                {#if item.firstUserTag}
                  <span class="tag-chip">{item.firstUserTag}</span>
                {/if}
                <span>{formatDate(item.lastMessageAt)}</span>
                <span>·</span>
                <span>{item.messageCount} msgs</span>
                {#if item.country}
                  <span>·</span>
                  <span>{item.country}</span>
                {/if}
                {#if item.firstPageUrl}
                  <span>·</span>
                  <span title={item.firstPageUrl}>{pagePath(item.firstPageUrl)}</span>
                {/if}
              </div>
            </button>
          </li>
        {/each}
      </ul>
      {#if nextCursor}
        <div class="more">
          <button type="button" class="link" onclick={loadMore} disabled={loading}>
            {loading ? "Loading…" : "Load more"}
          </button>
        </div>
      {/if}
    </div>

    <div class="transcript-col" bind:this={transcriptCol}>
      {#if !selectedId}
        <div class="empty-state muted">Select a conversation to view its transcript.</div>
      {:else if selectedLoading}
        <div class="muted empty-state">Loading transcript…</div>
      {:else if transcriptError}
        <div class="banner error">{transcriptError}</div>
      {:else if selectedMessages}
        <div class="transcript">
          {#if selectedFirstPageUrl || selectedLocation}
            <div class="entry-page muted">
              {#if selectedFirstPageUrl}
                <div>
                  Started on
                  <a href={selectedFirstPageUrl} target="_blank" rel="noopener noreferrer">
                    {displayUrl(selectedFirstPageUrl)}
                  </a>
                </div>
              {/if}
              {#if selectedLocation}
                <div>from {selectedLocation}</div>
              {/if}
            </div>
          {/if}
          {#each selectedMessages as msg, i (i)}
            <div class="msg" class:msg-user={msg.role === "user"}>
              <div class="msg-role">
                <span>{msg.role}</span>
                {#if tagLabel(msg.tag, msg.tagDetail)}
                  <span class="tag-chip">{tagLabel(msg.tag, msg.tagDetail)}</span>
                {/if}
              </div>
              {#if msg.role === "assistant"}
                <div class="msg-content">{@html renderMarkdown(msg.content, siteOrigin)}</div>
              {:else}
                <div class="msg-content">{msg.content}</div>
              {/if}
            </div>
          {/each}
        </div>
      {/if}
    </div>
  </div>
{/if}

<style>
  .controls {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    margin-bottom: 1rem;
    flex-wrap: wrap;
  }

  .filters {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  /* Override the global `select { width: 100% }` from app.css — the date-range
     and topic pickers need to shrink-wrap to their content so they don't span
     the row. */
  .range-select {
    width: auto;
    padding: 0.375rem 0.5rem;
    font-size: 0.875rem;
  }

  /* Topic chip — shown on each conversation row (first message's topic) and
     next to the role label of tagged visitor turns in the transcript. */
  .tag-chip {
    display: inline-block;
    padding: 0.0625rem 0.4375rem;
    border-radius: 999px;
    font-size: 0.6875rem;
    font-weight: 600;
    text-transform: none;
    letter-spacing: 0;
    line-height: 1.4;
    color: var(--clr-accent-1);
    background: color-mix(in srgb, var(--clr-accent-1) 14%, var(--clr-base));
    border: 1px solid color-mix(in srgb, var(--clr-accent-1) 30%, var(--clr-base));
    white-space: nowrap;
  }

  .lead-chip {
    color: var(--clr-base);
    background: var(--clr-accent-1);
    border-color: var(--clr-accent-1);
  }

  /* Top-topics rollup strip above the conversation list. */
  .topics {
    margin-bottom: 1rem;
    padding: 0.875rem 1rem;
    background: var(--clr-base-2);
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
  }

  .topics-head {
    font-size: 0.8125rem;
    margin-bottom: 0.625rem;
  }

  ul.topics-list {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  button.topic-row {
    display: grid;
    grid-template-columns: 10.5rem 1fr 4.5rem;
    align-items: center;
    gap: 0.75rem;
    width: 100%;
    background: none;
    border: 0;
    padding: 0.25rem 0.375rem;
    border-radius: 0.375rem;
    font: inherit;
    color: var(--clr-contrast);
    text-align: left;
    cursor: pointer;
    transition: background 0.12s;

    &:hover { background: var(--clr-base); }
  }

  button.topic-row.active {
    background: color-mix(in srgb, var(--clr-accent-1) 16%, var(--clr-base));
  }

  .topic-name {
    font-size: 0.8125rem;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .topic-bar {
    height: 0.5rem;
    background: var(--clr-base-3);
    border-radius: 999px;
    overflow: hidden;
  }

  .topic-fill {
    display: block;
    height: 100%;
    background: var(--clr-accent-1);
    border-radius: 999px;
  }

  .topic-count {
    font-size: 0.75rem;
    color: var(--clr-contrast-3);
    text-align: right;
    white-space: nowrap;
  }

  .topics-toggle {
    margin-top: 0.625rem;
    font-size: 0.8125rem;
  }

  .other-details {
    margin-top: 0.5rem;
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
  }

  .right-group {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    flex-wrap: wrap;
  }

  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: none;
    border: 0;
    padding: 0.375rem;
    border-radius: 0.375rem;
    color: var(--clr-contrast-3);
    cursor: pointer;
    transition: background 0.12s, color 0.12s;

    svg {
      width: 1.25rem;
      height: 1.25rem;
      display: block;
    }

    &:hover {
      background: var(--clr-base-2);
      color: var(--clr-accent-1);
    }

    &:disabled {
      cursor: not-allowed;

      &:hover {
        background: none;
        color: var(--clr-contrast-3);
      }
    }
  }

  .icon-btn-disabled {
    cursor: not-allowed;

    &:hover {
      background: none;
      color: var(--clr-contrast-3);
    }
  }

  .spinning {
    animation: spin 0.9s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .summary {
    font-size: 0.875rem;
  }

  /* Two-column list/detail layout. flex-wrap + flex-basis lets the columns
     collapse to a single column when the container is too narrow for both
     bases to fit, no media queries needed. min-width:0 lets each child
     actually shrink past its content's intrinsic width. */
  .layout {
    display: flex;
    flex-wrap: wrap;
    gap: 1rem;
    align-items: flex-start;
  }

  .list-col {
    flex: 1 1 280px;
    min-width: 0;
    max-height: calc(100vh - 12rem);
    overflow-y: auto;
  }

  .transcript-col {
    flex: 2.2 1 420px;
    min-width: 0;
    max-height: calc(100vh - 12rem);
    overflow-y: auto;
    background: var(--clr-base);
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    padding: 1rem;
  }

  ul.conversations {
    list-style: none;
    padding: 0;
    margin: 0;
    background: var(--clr-base-2);
    border: 1px solid var(--clr-base-3);
    border-radius: 0.5rem;
    overflow: hidden;

    li {
      border-top: 1px solid var(--clr-base-3);

      &:first-child { border-top: 0; }
    }
  }

  button.row {
    display: block;
    width: 100%;
    background: none;
    color: var(--clr-contrast);
    border: 0;
    padding: 0.75rem 1rem;
    font: inherit;
    text-align: left;

    &:hover { background: var(--clr-base); }
  }

  li.active button.row {
    background: color-mix(in srgb, var(--clr-accent-1) 18%, var(--clr-base-2));
  }

  .row-preview {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-size: 1rem;
  }

  .row-meta {
    display: flex;
    flex-wrap: wrap;
    gap: 0.375rem;
    font-size: 0.75rem;
    color: var(--clr-contrast-3);
    margin-top: 0.25rem;
  }

  .empty-state {
    padding: 1.5rem 1rem;
    text-align: center;
  }

  .transcript {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }

  .entry-page {
    font-size: 0.8125rem;
    padding-bottom: 0.5rem;
    border-bottom: 1px solid var(--clr-base-3);
    margin-bottom: 0.25rem;

    a {
      color: var(--clr-accent-1);
      text-decoration: none;

      &:hover { text-decoration: underline; }
    }
  }

  .msg {
    display: flex;
    flex-direction: column;
    gap: 0.125rem;
  }

  .msg-role {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--clr-contrast-3);
  }

  .msg-content {
    white-space: pre-wrap;
    word-wrap: break-word;
    background: var(--clr-base-2);
    border: 1px solid var(--clr-base-3);
    border-radius: 0.375rem;
    padding: 0.5rem 0.75rem;
    font-size: 0.875rem;
  }

  .msg-user .msg-content {
    background: color-mix(in srgb, var(--clr-accent-1) 10%, var(--clr-base));
    border-color: color-mix(in srgb, var(--clr-accent-1) 30%, var(--clr-base));
  }

  .more {
    margin: 1rem 0;
    text-align: center;
  }
</style>

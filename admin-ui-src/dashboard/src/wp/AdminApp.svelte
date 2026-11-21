<script lang="ts">
  // Root of the WordPress plugin's settings screen (mounted by entry.ts into
  // a shadow root). State that the dashboard keeps in location.hash lives in
  // component state here: the WP admin URL isn't ours to touch.
  import { onMount } from "svelte";
  import { createTokenClient, provideApi, readError, type UnauthorizedReason } from "../api";
  import SystemPrompt from "../SystemPrompt.svelte";
  import Appearance from "../Appearance.svelte";
  import ChatLog from "../ChatLog.svelte";
  import Leads from "../Leads.svelte";
  import Toasts from "../Toasts.svelte";
  import PlanCard from "./PlanCard.svelte";
  import AccountEmail from "./AccountEmail.svelte";
  import type { MountOptions, SiteInfo } from "./types";

  let { apiBase, token, agentKey, siteUrl, returnUrl, clientVersion, onUnauthorized }: MountOptions =
    $props();

  let host = $derived.by(() => {
    try {
      return new URL(siteUrl).host;
    } catch {
      return agentKey;
    }
  });

  // Set by any 426 upgrade_required: this plugin version is retired, so the
  // screens are replaced by an update prompt.
  let upgradeMessage = $state<string | null>(null);
  // Set on 401 / 409 site_mismatch. The plugin's onUnauthorized shows its own
  // Reconnect UI; this replaces the screens so each tab doesn't repeat the error.
  let disconnected = $state<UnauthorizedReason | null>(null);

  // Mount options are fixed for the life of the mount; remount to change them.
  // svelte-ignore state_referenced_locally
  const api = createTokenClient({
    apiBase,
    token,
    clientVersion,
    siteHost: host,
    onUnauthorized: (reason) => {
      disconnected ??= reason;
      onUnauthorized?.(reason);
    },
    onUpgradeRequired: (message) => (upgradeMessage = message),
  });
  provideApi(api);

  type Tab = "systemPrompt" | "appearance" | "chatlog" | "leads";
  const TABS: { id: Tab; label: string }[] = [
    { id: "systemPrompt", label: "System prompt" },
    { id: "appearance", label: "Appearance" },
    { id: "chatlog", label: "Conversations" },
    { id: "leads", label: "Leads" },
  ];
  let tab = $state<Tab>("systemPrompt");
  let conversationId = $state<string | null>(null);

  let site = $state<SiteInfo | null>(null);
  let siteError = $state<string | null>(null);

  onMount(() => void loadSite());

  async function loadSite() {
    try {
      const res = await api.fetch("/site");
      if (!res.ok) {
        siteError = (await readError(res)).error;
        return;
      }
      site = (await res.json()) as SiteInfo;
      siteError = null;
    } catch (e) {
      siteError = e instanceof Error ? e.message : String(e);
    }
  }

  function setTab(t: Tab) {
    tab = t;
    conversationId = null;
  }

  function openConversation(id: string) {
    conversationId = id;
    tab = "chatlog";
  }

  let preview = $derived(site?.mode === "preview");

  // notice.level is open-ended; anything that sounds like trouble gets the
  // error style.
  function noticeClass(level: string): string {
    if (/error|critical|danger|block/i.test(level)) return "error";
    if (/success|ok/i.test(level)) return "success";
    return "";
  }
</script>

<div class="cp-admin">
  {#if upgradeMessage}
    <div class="banner error">
      <strong>Please update the Chatporch plugin.</strong>
      {upgradeMessage} Go to Plugins in your WordPress admin and update Chatporch
      AI Chatbot to keep editing your chatbot.
    </div>
  {:else if disconnected}
    <div class="banner error">
      {disconnected === "site_mismatch"
        ? "This connection belongs to a different site address, so it's paused here. Reconnect to link this site to your chatbot."
        : "This site is no longer connected to Chatporch. Reconnect to keep editing your chatbot."}
    </div>
  {:else}
  {#if siteError}
    <div class="banner error">{siteError}</div>
  {/if}

  {#if site?.notice}
    <div class="banner {noticeClass(site.notice.level)}">{site.notice.message}</div>
  {/if}

  {#if site}
    <div class="overview">
      <p class="status" class:live={site.live}>
        <span class="dot" aria-hidden="true"></span>
        {#if site.live}
          Your chatbot is live on {host}{preview ? " as a preview" : ""}.
        {:else}
          Your chatbot isn't live yet. Fill in the required fields on the
          System prompt tab to turn it on.
        {/if}
      </p>
      {#if site.live}
        <p class="hint">
          Not seeing it on your site? Your caching plugin or CDN (such as
          Cloudflare) may be serving an older copy of your pages. Clear its
          cache, then reload your site.
        </p>
      {/if}
      {#if site.ownerEmail}
        <AccountEmail
          email={site.ownerEmail}
          changeable={site.ownerEmailChangeable}
          onChanged={() => void loadSite()}
        />
      {/if}
      {#if preview}
        <div class="banner">
          <strong>Preview mode.</strong> We couldn't reach this site at a public
          address, so we can't read its pages. Your bot only knows the site name
          and tagline. Once the site is online at its real address, reconnect
          the plugin there. We'll read your pages and keep the settings you made
          here.
        </div>
      {:else}
        <PlanCard {site} {returnUrl} />
      {/if}
    </div>
  {/if}

  <nav class="tabs" aria-label="Chatbot settings">
    {#each TABS as t (t.id)}
      <button
        type="button"
        class="tab"
        class:active={tab === t.id}
        aria-current={tab === t.id ? "page" : undefined}
        onclick={() => setTab(t.id)}
      >{t.label}</button>
    {/each}
  </nav>

  {#if tab === "systemPrompt"}
    <SystemPrompt {agentKey} {siteUrl} {preview} onChanged={() => void loadSite()} />
  {:else if tab === "appearance"}
    <Appearance {agentKey} />
  {:else if tab === "chatlog"}
    <ChatLog
      {agentKey}
      agentName={agentKey}
      onBack={() => {}}
      hideHeader={true}
      openId={conversationId}
      onSelect={(id) => (conversationId = id)}
    />
  {:else if tab === "leads"}
    <Leads {agentKey} onOpenConversation={openConversation} />
  {/if}
  {/if}
</div>

<Toasts />

<style>
  .cp-admin {
    padding: clamp(1rem, 0.5rem + 1.5vw, 2rem);
  }

  .overview {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    margin-block-end: 1.5rem;
  }

  .status {
    display: flex;
    align-items: baseline;
    gap: 0.5rem;
    margin: 0;
    font-weight: 500;

    .dot {
      flex-shrink: 0;
      inline-size: 0.625rem;
      block-size: 0.625rem;
      border-radius: 50%;
      background: var(--clr-contrast-3);
    }

    &.live .dot { background: var(--clr-success-contrast); }
  }

  .hint { margin: 0; }
</style>

// Shapes the WordPress bundle reads. The /api/v1 contract is in
// docs/wordpress-plugin.md; never change it incompatibly. Old bundles run
// against today's server for years, so treat enums as open (unknown values
// render generically).

import type { UnauthorizedReason } from "../api";

export type MountOptions = {
  apiBase: string;
  token: string;
  agentKey: string;
  siteUrl: string;
  returnUrl: string;
  clientVersion: string;
  onUnauthorized?: (reason: UnauthorizedReason) => void;
};

export type SiteInfo = {
  agentKey: string;
  mode: string; // "site" | "preview"
  ownerEmail: string;
  ownerEmailChangeable: boolean;
  live: boolean;
  importPending: boolean;
  dashboardUrl: string;
  notice: { level: string; message: string } | null;
  minPluginVersion: string | null;
};

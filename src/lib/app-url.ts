/**
 * Resolves the canonical public origin for invite links, password-reset redirects,
 * and shareable isolated branch login URLs (`/?branch=<slug>`).
 *
 * Priority:
 *  1) `NEXT_PUBLIC_APP_URL` (set in production hosting env / `.env.local`, e.g. `https://app.example.com`)
 *  2) Current browser `window.location.origin` (auto-adapts cleanly in dev and deployed previews)
 */
export function getAppOrigin(): string {
  const configured = process.env["NEXT_PUBLIC_APP_URL"]?.trim().replace(/\/+$/, "");
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured;
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin.replace(/\/+$/, "");
  }
  return "";
}

/** Builds the isolated URL-routed login link for a specific branch slug. */
export function buildBranchLoginUrl(slug: string): string {
  const origin = getAppOrigin();
  const path = `/?branch=${encodeURIComponent(slug)}`;
  return origin ? `${origin}${path}` : path;
}

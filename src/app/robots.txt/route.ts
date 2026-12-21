import { siteOrigin } from "@/content/church";
import { deploymentKind, indexingAllowed } from "@/server/deployment/environment";

/**
 * robots.txt.
 * - Staging: disallow everything (staging safety rule 10, together with the noindex meta and the
 *   X-Robots-Tag header).
 * - Production (owner launch decision, 10 Dec 2026): crawl the public site, keep the admin area and
 *   API out, and point to the sitemap.
 * - Local runs: 404.
 */
export const dynamic = "force-dynamic";

const text = (body: string, extra: Record<string, string> = {}) =>
  new Response(body, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", ...extra } });

export function GET() {
  if (deploymentKind() === "staging") return text("User-agent: *\nDisallow: /\n", { "x-robots-tag": "noindex, nofollow" });
  if (!indexingAllowed()) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8" } });
  return text(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteOrigin}/sitemap.xml\n`);
}

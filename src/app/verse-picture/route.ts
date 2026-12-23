import { readVersePicture } from "@/server/cms/verse-picture";

/** Public homepage picture: GET /verse-picture?v={version}. Serves only the one picture slot. */
export const dynamic = "force-dynamic";

export async function GET() {
  const bytes = await readVersePicture().catch(() => null);
  if (!bytes) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": "image/webp",
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cross-origin-resource-policy": "same-origin",
    },
  });
}

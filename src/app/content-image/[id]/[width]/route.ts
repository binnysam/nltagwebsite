import { publicContentPicture } from "@/server/cms/content-picture";

/**
 * Picture of a published sermon, song, article or ministry: GET /content-image/{assetId}/{480|960|1600}.
 * A resized WebP copy without metadata; anything that is not on a public page is the same 404 as
 * "does not exist". Originals are never served here.
 */
export const dynamic = "force-dynamic";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export async function GET(_req: Request, { params }: { params: Promise<{ id: string; width: string }> }) {
  const { id, width } = await params;
  const bytes = UUID.test(id) && /^\d{3,4}$/.test(width) ? await publicContentPicture(id, Number(width)).catch(() => null) : null;
  if (!bytes) return new Response("Not found", { status: 404, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "content-type": "image/webp",
      // Short public cache: unpublishing takes effect within minutes.
      "cache-control": "public, max-age=300",
      "x-content-type-options": "nosniff",
      "content-security-policy": "default-src 'none'; sandbox",
      "cross-origin-resource-policy": "same-origin",
    },
  });
}

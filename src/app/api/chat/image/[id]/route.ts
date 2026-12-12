import { db } from "@/server/db/client";
import { browserToken } from "@/server/chat/token";
import { getMedia } from "@/server/media";
import { purgeImages } from "@/server/boot/mock-sync";

let lastPurge = 0;

// A customer image is served only to the browser that sent it, and only until it is deleted (24 h, DS-26).
export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const media = getMedia();
  if (Date.now() - lastPurge > 10 * 60_000) {
    lastPurge = Date.now();
    void purgeImages(db, (k) => media.remove(k)).catch(() => undefined);
  }
  const { id } = await ctx.params;
  const token = await browserToken(false);
  if (!token || !/^[0-9a-f-]{36}$/.test(id)) return new Response(null, { status: 404 });
  const img = await db.userImage.findFirst({ where: { id, deletedAt: null, deleteAfter: { gt: new Date() }, conversation: { browserTokenId: token.id } } });
  if (!img) return new Response(null, { status: 404 });
  const file = await media.get(img.storageKey);
  if (!file) return new Response(null, { status: 404 });
  return new Response(Buffer.from(file.body), { headers: { "content-type": img.mime, "cache-control": "private, no-store" } });
}

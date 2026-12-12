import { browserToken } from "@/server/chat/token";
import { receiveImage } from "@/server/chat/pipeline";
import { viewAfter } from "@/server/chat/respond";
import { channelOr404 } from "@/server/chat/channel";
import { getMedia } from "@/server/media";

// EP-10: one image per message; JPEG/PNG/WebP up to 5 MB (DEC-362).
const TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX = 5 * 1024 * 1024;

export async function POST(req: Request) {
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const widget = form?.get("widget");
  const c = await channelOr404(typeof widget === "string" && widget ? widget : null);
  if ("error" in c) return c.error;
  if (!(file instanceof File) || !TYPES.includes(file.type) || file.size > MAX || file.size === 0) {
    return Response.json({ error: "این تصویر قابل استفاده نیست. می‌توانید بدون تصویر ادامه دهید." }, { status: 400 });
  }
  const token = await browserToken(true);
  const media = getMedia();
  const id = await receiveImage(token!.id, c.channel, { body: Buffer.from(await file.arrayBuffer()), mime: file.type }, (k, b, t) => media.put(k, b, t));
  return viewAfter(id, c.channel);
}

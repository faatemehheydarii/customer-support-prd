import { getMedia } from "@/server/media";

// Serves product images from storage (bucket stays private). Only product images are readable here.
export async function GET(_req: Request, { params }: { params: Promise<{ key: string[] }> }) {
  const key = (await params).key.join("/");
  if (!/^products\/[0-9a-f-]{36}\/[0-9a-f-]{36}(-card)?\.webp$/.test(key)) return new Response(null, { status: 404 });
  const file = await getMedia().get(key);
  if (!file) return new Response(null, { status: 404 });
  return new Response(Buffer.from(file.body), { headers: { "content-type": file.contentType, "cache-control": "public, max-age=31536000, immutable" } });
}

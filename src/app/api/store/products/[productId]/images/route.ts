import { requireStorePermission, requireStoreRole, withAccess } from "@/server/auth/guards";
import { addProductImage, listProductImages, removeProductImage, setPrimaryImage } from "@/server/store/images";

// Product images of SCR-22 (US-08-05). Upload: multipart field «file» (+ «alt»).
export async function GET(_req: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return withAccess(async () => {
    await requireStoreRole();
    return Response.json(await listProductImages(productId));
  });
}

export async function POST(req: Request, { params }: { params: Promise<{ productId: string }> }) {
  const { productId } = await params;
  return withAccess(async () => {
    const user = await requireStorePermission("products");
    const form = await req.formData().catch(() => null);
    const file = form?.get("file");
    if (!(file instanceof File)) return Response.json({ ok: false, error: "تصویری انتخاب نشده است." }, { status: 400 });
    const r = await addProductImage(productId, user.id, Buffer.from(await file.arrayBuffer()), String(form?.get("alt") ?? ""));
    return Response.json(r, { status: r.ok ? 200 : 400 });
  });
}

// DELETE ?image=<id> removes; PATCH ?image=<id> makes it the primary image.
export async function DELETE(req: Request) {
  return withAccess(async () => {
    await requireStorePermission("products");
    const r = await removeProductImage(new URL(req.url).searchParams.get("image") ?? "");
    return Response.json(r, { status: r.ok ? 200 : 400 });
  });
}

export async function PATCH(req: Request) {
  return withAccess(async () => {
    await requireStorePermission("products");
    const r = await setPrimaryImage(new URL(req.url).searchParams.get("image") ?? "");
    return Response.json(r, { status: r.ok ? 200 : 400 });
  });
}

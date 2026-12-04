"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ImagePlusIcon, StarIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Img = { id: string; cardUrl: string; isPrimary: boolean; altText: string };

// Product images block for SCR-22 (US-08-05). Drop in the product edit view: <ProductImages productId={id} canEdit />.
export function ProductImages({ productId, canEdit }: { productId: string; canEdit: boolean }) {
  const [images, setImages] = useState<Img[]>([]);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const url = `/api/store/products/${productId}/images`;

  const load = useCallback(async () => {
    const r = await fetch(url, { cache: "no-store" });
    if (r.ok) setImages(await r.json());
  }, [url]);
  useEffect(() => {
    const t = setTimeout(load, 0);
    return () => clearTimeout(t);
  }, [load]);

  async function call(req: Promise<Response>, success: string) {
    setBusy(true);
    const r = await req.catch(() => null);
    const data = await r?.json().catch(() => null);
    setBusy(false);
    if (!r?.ok) return toast.error(data?.error ?? "انجام نشد. دوباره تلاش کنید.");
    toast.success(success);
    load();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-label">تصویرها ({images.length.toLocaleString("fa-IR")} از ۸)</span>
        {canEdit && (
          <>
            <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const body = new FormData();
              body.set("file", f);
              call(fetch(url, { method: "POST", body }), "تصویر افزوده شد.");
            }} />
            <Button size="sm" variant="outline" disabled={busy || images.length >= 8} onClick={() => input.current?.click()}>
              <ImagePlusIcon /> افزودن تصویر
            </Button>
          </>
        )}
      </div>
      <p className="text-caption text-muted-foreground">JPG، PNG یا WebP، حداکثر ۲ مگابایت. تصویر اصلی در فروشگاه و کارت‌های چت دیده می‌شود.</p>
      {images.length > 0 && (
        <ul className="grid grid-cols-4 gap-3">
          {images.map((img) => (
            <li key={img.id} className="flex flex-col gap-1">
              {/* eslint-disable-next-line @next/next/no-img-element -- served from storage */}
              <img src={img.cardUrl} alt={img.altText} className="aspect-[4/5] w-full rounded-md border object-cover" />
              <div className="flex items-center justify-between">
                {img.isPrimary ? <span className="text-caption text-primary">تصویر اصلی</span> : canEdit ? (
                  <button className="flex items-center gap-1 text-caption hover:text-primary" disabled={busy} onClick={() => call(fetch(`${url}?image=${img.id}`, { method: "PATCH" }), "تصویر اصلی تغییر کرد.")}>
                    <StarIcon className="size-3" /> اصلی شود
                  </button>
                ) : <span />}
                {canEdit && (
                  <button aria-label="حذف تصویر" className="text-muted-foreground hover:text-destructive" disabled={busy} onClick={() => call(fetch(`${url}?image=${img.id}`, { method: "DELETE" }), "تصویر حذف شد.")}>
                    <Trash2Icon className="size-4" />
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

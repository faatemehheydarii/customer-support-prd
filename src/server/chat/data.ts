import "server-only";
import { db } from "@/server/db/client";
import { cardImages } from "@/server/store/images";
import type { CatalogProduct, KnowledgeItem, SampleOrderItem, Vocabulary } from "@/domain/assistant/types";
import type { WorkingHours } from "@/domain/rules/hours";

// Approved data only (the latest approved version of each item). Small demo store: read per request.
export async function loadStore() {
  const [settings, attrDefs, products, knowledge, orders, images] = await Promise.all([
    db.storeSettings.findUnique({ where: { id: 1 } }),
    db.attributeDef.findMany({ include: { versions: { where: { approvalStatus: "approved" }, orderBy: { versionNo: "desc" }, take: 1 } } }),
    db.product.findMany({
      include: {
        versions: { where: { approvalStatus: "approved" }, orderBy: { versionNo: "desc" }, take: 1 },
        variants: {
          include: {
            versions: { where: { approvalStatus: "approved" }, orderBy: { versionNo: "desc" }, take: 1 },
            inventory: { where: { approvalStatus: "approved", activeInCheck: true }, orderBy: { versionNo: "desc" }, take: 1 },
          },
        },
      },
    }),
    db.knowledgeVersion.findMany({ where: { approvalStatus: "approved" }, orderBy: [{ sourceId: "asc" }, { versionNo: "desc" }], distinct: ["sourceId"] }),
    db.sampleOrder.findMany(),
    cardImages(),
  ]);

  const attrName = Object.fromEntries(attrDefs.filter((a) => a.versions[0]).map((a) => [a.id, a.versions[0].name]));
  const catalog: CatalogProduct[] = products
    .filter((p) => p.versions[0]?.isActive)
    .map((p) => {
      const v = p.versions[0];
      const attributes = Object.fromEntries(
        Object.entries((v.attributeValues ?? {}) as Record<string, string[]>).filter(([id]) => attrName[id]).map(([id, vals]) => [attrName[id], vals]),
      );
      return {
        id: p.id,
        code: p.code,
        name: v.name,
        image: images[p.id] ?? `/products/${p.code}.svg`,
        price: v.price,
        attributes,
        variants: p.variants
          .filter((x) => x.versions[0]?.isActive)
          .map((x) => ({
            id: x.id,
            color: x.versions[0].color ?? "",
            size: x.versions[0].size ?? "",
            record: x.inventory[0] ? { availability: x.inventory[0].availability, verifiedAt: x.inventory[0].verifiedAt } : null,
          })),
      };
    });

  const now = new Date();
  const knowledgeItems: KnowledgeItem[] = knowledge
    .filter((k) => !k.validUntil || k.validUntil > now)
    .map((k) => ({ id: k.sourceId, versionNo: k.versionNo, topic: k.topic, body: k.body }));
  const orderItems: SampleOrderItem[] = orders.map((o) => ({ orderCode: o.orderCode, statusText: o.statusText, trackingCode: o.trackingCode, deliveryDue: o.deliveryDue }));

  const attributes: Record<string, string[]> = {};
  for (const a of attrDefs) {
    const v = a.versions[0];
    if (v) attributes[v.name] = ((v.allowedValues ?? []) as { value: string }[]).map((x) => x.value);
  }
  const vocabulary: Vocabulary = {
    products: catalog.map((p) => p.name),
    colors: [...new Set(catalog.flatMap((p) => p.variants.map((v) => v.color)).filter(Boolean))],
    sizes: [...new Set(catalog.flatMap((p) => p.variants.map((v) => v.size)).filter(Boolean))],
    attributes,
    topics: [...new Set(knowledgeItems.map((k) => k.topic))],
  };

  return {
    settings: {
      storeName: settings?.storeName ?? "فروشگاه نمایشی",
      timezone: settings?.timezone ?? "Asia/Tehran",
      thresholdMinutes: settings?.freshnessThresholdMinutes ?? null,
      paused: settings?.assistantPaused ?? false,
      workingHours: (settings?.workingHours ?? {}) as WorkingHours,
      responseTimeText: settings?.responseTimeText ?? null,
      altContactText: settings?.altContactText ?? null,
      tone: (settings?.toneStyle ?? "formal") as "formal" | "casual",
      capabilities: { recommend: true, alternatives: true, rescue: true, ...((settings?.assistantCapabilities ?? {}) as Record<string, boolean>) },
      toneNote: settings?.toneNote ?? null,
    },
    catalog,
    knowledge: knowledgeItems,
    orders: orderItems,
    vocabulary,
  };
}
export type StoreData = Awaited<ReturnType<typeof loadStore>>;

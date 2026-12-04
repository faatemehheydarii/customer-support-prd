import "server-only";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";
import { stockOutcome } from "@/domain/rules/stock";

// SCR-20 / SCR-21 (PRD-05c, US-05-01, US-05-02). Callers check access first:
// read = requireStoreRole(); write = requireStorePermission("inventory").

const variantLabel = (v: { product: { versions: { name: string }[] }; versions: { color: string | null; size: string | null }[] }) =>
  [v.product.versions[0]?.name, v.versions[0]?.color, v.versions[0]?.size].filter(Boolean).join("، ");

const latestApproved = { where: { approvalStatus: "approved" as const }, orderBy: { versionNo: "desc" as const }, take: 1 };

/** SCR-20: open (or closed) cases, most customers first, then newest (DEC-110). */
export async function listDiscrepancies(status: "open" | "closed" = "open") {
  const rows = await db.discrepancy.findMany({
    where: { status },
    orderBy: status === "open" ? [{ customersAsked: "desc" }, { lastOccurredAt: "desc" }] : [{ closedAt: "desc" }],
    include: {
      variant: {
        include: {
          versions: latestApproved,
          product: { include: { versions: latestApproved } },
          inventory: { where: { approvalStatus: "approved", activeInCheck: true }, orderBy: { versionNo: "desc" }, take: 1 },
        },
      },
    },
  });
  return rows.map((d) => {
    const rec = d.variant.inventory[0];
    return {
      id: d.id,
      variantId: d.variantId,
      variant: variantLabel(d.variant),
      type: d.type,
      customersAsked: d.customersAsked,
      occurrences: d.occurrenceCount,
      lastAskedAt: d.lastOccurredAt.toISOString(),
      current: rec ? { availability: rec.availability, quantity: rec.quantity, verifiedAt: rec.verifiedAt?.toISOString() ?? null, version: rec.versionNo } : null,
      status: d.status,
      closeMethod: d.closeMethod,
      closedBy: d.closedBy,
      closedAt: d.closedAt?.toISOString() ?? null,
    };
  });
}

/** Menu counter (AC-02-02-4): number of open cases. */
export const openDiscrepancyCount = () => db.discrepancy.count({ where: { status: "open" } });

/** SCR-21: current record, draft, open cases and version history of one variant. */
export async function variantInventory(variantId: string) {
  const v = await db.variant.findUnique({
    where: { id: variantId },
    include: {
      versions: latestApproved,
      product: { include: { versions: latestApproved } },
      inventory: { orderBy: { versionNo: "desc" } },
      discrepancies: { where: { status: "open" } },
    },
  });
  if (!v) return null;
  const settings = await db.storeSettings.findUnique({ where: { id: 1 } });
  const approved = v.inventory.filter((r) => r.approvalStatus === "approved");
  const current = approved[0] ?? null;
  const draft = v.inventory.find((r) => r.approvalStatus === "draft" && (!current || r.versionNo > current.versionNo)) ?? null;
  const result = stockOutcome(current ? { availability: current.availability, verifiedAt: current.verifiedAt } : null, settings?.freshnessThresholdMinutes ?? null, new Date()).result;
  return {
    variantId: v.id,
    variant: variantLabel(v),
    openCases: v.discrepancies.map((d) => ({ id: d.id, type: d.type })),
    result, // what the assistant would say now: in_stock | out_of_stock | unknown
    current: current && { availability: current.availability, quantity: current.quantity, source: current.source, verifiedAt: current.verifiedAt?.toISOString() ?? null, version: current.versionNo, rowVersion: current.rowVersion },
    draft: draft && { availability: draft.availability, quantity: draft.quantity, createdAt: draft.createdAt.toISOString(), createdBy: draft.sourceUserId },
    history: approved.map((r) => ({ version: r.versionNo, availability: r.availability, quantity: r.quantity, verifiedAt: r.verifiedAt?.toISOString() ?? null, by: r.approvedBy ?? r.source })),
  };
}

type Fix = { availability: "in_stock" | "out_of_stock"; quantity?: number | null };

/**
 * «تأیید» (approve=true) writes a new approved version, verified now, and closes this variant's open
 * cases; «ذخیره پیش‌نویس» (approve=false) stores a draft the assistant ignores. `expectedVersion` is the
 * version the form was opened with: a newer one means a concurrent edit (DEC-107).
 * Re-confirm («بله، هنوز درست است»): pass the current values with approve=true.
 */
export async function saveInventory(variantId: string, userId: string, fix: Fix, approve: boolean, expectedVersion: number | null) {
  if (fix.quantity != null && (!Number.isInteger(fix.quantity) || fix.quantity < 0)) return { ok: false as const, error: "تعداد باید عددی صحیح و دست‌کم صفر باشد." };
  if (fix.availability === "out_of_stock" && fix.quantity) return { ok: false as const, error: "برای «ناموجود» تعداد باید خالی یا صفر باشد." };
  if (fix.availability === "in_stock" && fix.quantity === 0) return { ok: false as const, error: "برای «موجود» تعداد نمی‌تواند صفر باشد." };
  return db.$transaction(async (tx) => {
    const last = await tx.inventoryRecord.findFirst({ where: { variantId }, orderBy: { versionNo: "desc" } });
    const currentApproved = await tx.inventoryRecord.findFirst({ where: { variantId, approvalStatus: "approved" }, orderBy: { versionNo: "desc" } });
    if ((currentApproved?.versionNo ?? null) !== expectedVersion) return { ok: false as const, error: "ویرایش هم‌زمان: این داده را کس دیگری تغییر داده است. صفحه به‌روز شد." };
    const versionNo = (last?.versionNo ?? 0) + 1;
    await tx.inventoryRecord.create({
      data: {
        variantId, versionNo, availability: fix.availability, quantity: fix.quantity ?? null, source: "پنل فروشگاه", sourceUserId: userId,
        approvalStatus: approve ? "approved" : "draft", approvedBy: approve ? userId : null, verifiedAt: approve ? new Date() : null,
      },
    });
    if (approve) {
      await tx.inventoryRecord.updateMany({ where: { variantId, versionNo: { lt: versionNo }, approvalStatus: "draft" }, data: { activeInCheck: false } });
      await tx.discrepancy.updateMany({ where: { variantId, status: "open" }, data: { status: "closed", closeMethod: "corrected", closedBy: userId, closedAt: new Date() } });
    }
    return { ok: true as const, versionNo };
  }).then(async (r) => {
    if (r.ok) await logEvent("EV-23", { actorType: "store", payload: { kind: "inventory", variantId, change: approve ? "approved" : "draft", version: r.versionNo } });
    return r;
  });
}

/** «بستن بدون اصلاح» with a required reason (US-05-02). */
export async function closeWithoutFix(discrepancyId: string, userId: string, reason: string) {
  if (!reason.trim()) return { ok: false as const, error: "دلیل بستن را بنویسید." };
  const r = await db.discrepancy.updateMany({ where: { id: discrepancyId, status: "open" }, data: { status: "closed", closeMethod: "closed_without_fix", closeReason: reason.slice(0, 500), closedBy: userId, closedAt: new Date() } });
  if (!r.count) return { ok: false as const, error: "این مورد قبلاً بسته شده است." };
  await logEvent("EV-23", { actorType: "store", payload: { kind: "discrepancy", discrepancyId, change: "closed_without_fix" } });
  return { ok: true as const };
}

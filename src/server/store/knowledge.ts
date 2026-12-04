import "server-only";
import { db } from "@/server/db/client";
import { logEvent } from "@/server/chat/events";

// SCR-23 «دانشنامه فروشگاه» (US-05-03, DEC-315). Read: requireStoreRole(). Write: requireStorePermission("knowledge").

export async function listKnowledge() {
  const sources = await db.knowledgeSource.findMany({ include: { versions: { orderBy: { versionNo: "desc" } } }, orderBy: { createdAt: "asc" } });
  const now = new Date();
  return sources.map((s) => {
    const approved = s.versions.find((v) => v.approvalStatus === "approved");
    const v = approved ?? s.versions[0];
    const [question, ...rest] = (v?.body ?? "").split("\n");
    return {
      id: s.id,
      topic: v?.topic ?? "",
      question,
      body: rest.join("\n"),
      validUntil: v?.validUntil?.toISOString() ?? null,
      expired: !!v?.validUntil && v.validUntil < now,
      lastApprovedAt: approved?.approvedAt?.toISOString() ?? null,
      pendingApproval: s.versions[0]?.approvalStatus === "draft",
      version: approved?.versionNo ?? null,
    };
  });
}

export async function knowledgeDetail(sourceId: string) {
  const s = await db.knowledgeSource.findUnique({ where: { id: sourceId }, include: { versions: { orderBy: { versionNo: "desc" } } } });
  if (!s) return null;
  const pick = (v?: (typeof s.versions)[number]) => {
    if (!v) return null;
    const [question, ...rest] = v.body.split("\n");
    return { version: v.versionNo, topic: v.topic, question, body: rest.join("\n"), validUntil: v.validUntil?.toISOString() ?? null, approvedAt: v.approvedAt?.toISOString() ?? null };
  };
  return {
    id: s.id,
    approved: pick(s.versions.find((v) => v.approvalStatus === "approved")),
    draft: s.versions[0]?.approvalStatus === "draft" ? pick(s.versions[0]) : null,
    history: s.versions.filter((v) => v.approvalStatus === "approved").map((v) => ({ version: v.versionNo, at: v.approvedAt?.toISOString() ?? null, by: v.approvedBy })),
  };
}

type Input = { topic: string; question: string; body: string; validUntil?: string | null };

/** Create (sourceId = null) or change an entry; approve=false keeps a draft the assistant ignores. */
export async function saveKnowledge(sourceId: string | null, userId: string, input: Input, approve: boolean, expectedVersion: number | null) {
  if (!input.topic.trim() || !input.question.trim() || !input.body.trim()) return { ok: false as const, error: "موضوع، پرسش و پاسخ را بنویسید." };
  const res = await db.$transaction(async (tx) => {
    const id = sourceId ?? (await tx.knowledgeSource.create({ data: {} })).id;
    const last = await tx.knowledgeVersion.findFirst({ where: { sourceId: id }, orderBy: { versionNo: "desc" } });
    const lastApproved = await tx.knowledgeVersion.findFirst({ where: { sourceId: id, approvalStatus: "approved" }, orderBy: { versionNo: "desc" } });
    if (sourceId && (lastApproved?.versionNo ?? null) !== expectedVersion) return { ok: false as const, error: "ویرایش هم‌زمان: این مورد را کس دیگری تغییر داده است." };
    const versionNo = (last?.versionNo ?? 0) + 1;
    await tx.knowledgeVersion.create({
      data: { sourceId: id, versionNo, topic: input.topic.trim(), body: `${input.question.trim()}\n${input.body.trim()}`, validUntil: input.validUntil ? new Date(input.validUntil) : null, approvalStatus: approve ? "approved" : "draft", approvedBy: approve ? userId : null, approvedAt: approve ? new Date() : null },
    });
    return { ok: true as const, sourceId: id, versionNo };
  });
  if (res.ok) await logEvent("EV-23", { actorType: "store", payload: { kind: "knowledge", sourceId: res.sourceId, change: approve ? "approved" : "draft", version: res.versionNo } });
  return res;
}

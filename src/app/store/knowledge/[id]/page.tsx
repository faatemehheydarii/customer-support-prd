import { notFound } from "next/navigation";
import { KnowledgeEditor } from "@/components/store/knowledge-editor";
import { requireStoreRole } from "@/server/auth/guards";
import { knowledgeDetail } from "@/server/store/knowledge";

export const dynamic = "force-dynamic";

function isExpired(date: string | null | undefined) {
  return !!date && new Date(date).getTime() < Date.now();
}

export default async function StoreKnowledgeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const [{ id }, user] = await Promise.all([params, requireStoreRole()]);
  const detail = await knowledgeDetail(id);
  if (!detail) notFound();
  const canEdit = user.storeRole === "manager" || user.permissions.some((permission) => permission.category === "knowledge" && permission.level === "edit");
  return (
    <KnowledgeEditor
      key={`${detail.id}-${detail.approved?.version ?? "none"}-${detail.draft?.version ?? "none"}`}
      sourceId={detail.id}
      detail={detail}
      canEdit={canEdit}
      isExpired={isExpired(detail.approved?.validUntil)}
    />
  );
}

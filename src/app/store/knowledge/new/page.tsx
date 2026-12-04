import { KnowledgeEditor } from "@/components/store/knowledge-editor";
import { requireStoreRole } from "@/server/auth/guards";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function NewStoreKnowledgePage() {
  const user = await requireStoreRole();
  const canEdit = user.storeRole === "manager" || user.permissions.some((permission) => permission.category === "knowledge" && permission.level === "edit");
  if (!canEdit) redirect("/store/knowledge");

  return <KnowledgeEditor sourceId={null} detail={null} canEdit={canEdit} isExpired={false} />;
}

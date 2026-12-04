import { notFound } from "next/navigation";
import { StaffForm } from "@/components/store/staff-form";
import type { StaffRow } from "@/components/store/staff-types";
import { requireStoreManagerPage } from "@/app/store/access";
import { staffDetail } from "@/server/store/users";

export const dynamic = "force-dynamic";

export default async function EditStaffPage({ params }: { params: Promise<{ userId: string }> }) {
  await requireStoreManagerPage();
  const staff = await staffDetail((await params).userId);
  if (!staff) notFound();
  return <StaffForm staff={staff as StaffRow} />;
}

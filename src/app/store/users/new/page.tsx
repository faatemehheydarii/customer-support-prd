import { StaffForm } from "@/components/store/staff-form";
import { requireStoreManagerPage } from "@/app/store/access";

export const dynamic = "force-dynamic";

export default async function NewStaffPage() {
  await requireStoreManagerPage();
  return <StaffForm staff={null} />;
}

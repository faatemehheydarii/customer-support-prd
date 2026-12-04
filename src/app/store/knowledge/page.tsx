import Link from "next/link";
import { PlusIcon } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import { PageHeader } from "@/components/shared/page-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faDate, faNumber } from "@/lib/format";
import { normalizeFa } from "@/lib/format";
import { requireStoreRole } from "@/server/auth/guards";
import { listKnowledge } from "@/server/store/knowledge";

export const dynamic = "force-dynamic";

type SearchParams = { q?: string; tab?: string };

export default async function StoreKnowledgePage({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const [user, entries, params] = await Promise.all([requireStoreRole(), listKnowledge(), searchParams]);
  const canEdit = user.storeRole === "manager" || user.permissions.some((permission) => permission.category === "knowledge" && permission.level === "edit");
  const query = normalizeFa(params.q ?? "");
  const tab = params.tab === "expired" || params.tab === "all" ? params.tab : "valid";
  const filtered = entries.filter((entry) => {
    const text = normalizeFa([entry.topic, entry.question, entry.body].filter(Boolean).join(" "));
    const matchesQuery = !query || text.includes(query);
    const matchesTab = tab === "all" || (tab === "expired" ? entry.expired : !entry.expired);
    return matchesQuery && matchesTab;
  });
  const listHref = (nextTab: "valid" | "expired" | "all") => {
    const search = new URLSearchParams({ tab: nextTab });
    if (params.q) search.set("q", params.q);
    return `/store/knowledge?${search.toString()}`;
  };
  const tabs = [
    { key: "valid", label: "معتبر" },
    { key: "expired", label: "منقضی" },
    { key: "all", label: "همه" },
  ] as const;

  return (
    <div>
      <PageHeader
        title="دانشنامه فروشگاه"
        actions={canEdit ? <Button asChild><Link href="/store/knowledge/new"><PlusIcon />افزودن</Link></Button> : undefined}
      />
      <form method="get" action="/store/knowledge" className="mb-4 flex flex-wrap items-center gap-2">
        <input type="hidden" name="tab" value={tab} />
        <Input aria-label="جست‌وجو در موضوع و متن" name="q" defaultValue={params.q ?? ""} placeholder="جست‌وجو در موضوع و متن" className="max-w-sm" />
        <Button type="submit" variant="outline">جست‌وجو</Button>
      </form>
      <nav aria-label="وضعیت دانشنامه" className="mb-4 flex flex-wrap gap-2">
        {tabs.map((item) => (
          <Button key={item.key} asChild variant={tab === item.key ? "secondary" : "outline"} size="sm">
            <Link href={listHref(item.key)} aria-current={tab === item.key ? "page" : undefined}>{item.label}</Link>
          </Button>
        ))}
      </nav>
      {filtered.length === 0 ? (
        entries.length === 0 && !query && tab !== "expired" ? (
          <EmptyState
            title="هنوز اطلاعاتی برای پاسخ‌گویی ثبت نشده است."
            description="تا وقتی ثبت نکنید، دستیار به پرسش‌های ارسال و مرجوعی جواب نمی‌دهد."
            action={canEdit ? <Button asChild><Link href="/store/knowledge/new"><PlusIcon />افزودن</Link></Button> : undefined}
          />
        ) : (
          <EmptyState title={query ? "اطلاعاتی با این جست‌وجو پیدا نشد." : "اطلاعاتی در این فهرست نیست."} />
        )
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>موضوع</TableHead>
                <TableHead>آغاز متن</TableHead>
                <TableHead>نسخه</TableHead>
                <TableHead>تاریخ اعتبار</TableHead>
                <TableHead>وضعیت</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">
                    <Link href={`/store/knowledge/${encodeURIComponent(entry.id)}`} className="text-primary hover:underline">
                      {entry.topic || "بدون موضوع"}
                    </Link>
                  </TableCell>
                  <TableCell className="max-w-md truncate">{entry.question || entry.body || "—"}</TableCell>
                  <TableCell className="tabular-nums">{entry.version == null ? "—" : faNumber(entry.version)}</TableCell>
                  <TableCell>{entry.validUntil ? faDate(entry.validUntil) : "بدون انقضا"}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {entry.pendingApproval && <Badge variant="outline">منتظر تأیید</Badge>}
                      {entry.expired ? <Badge variant="warning">منقضی</Badge> : !entry.pendingApproval && <Badge variant="success">معتبر</Badge>}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}

import { resolveReportRange } from "@/app/store/report/date-range";
import { requireStoreManager, withAccess } from "@/server/auth/guards";
import { eventsCsv } from "@/server/store/report";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withAccess(async () => {
    await requireStoreManager();
    const params = new URL(request.url).searchParams;
    const range = resolveReportRange("custom", params.get("from") ?? undefined, params.get("to") ?? undefined);
    if (!range.ok) return Response.json({ error: range.error }, { status: 400 });

    const csv = await eventsCsv(range.from, range.to);
    const filename = `store-report-${range.fromDay}-${range.toDay}.csv`;
    return new Response(csv, {
      headers: {
        "content-type": "text/csv; charset=utf-8",
        "content-disposition": `attachment; filename="${filename}"`,
        "cache-control": "no-store",
        "x-content-type-options": "nosniff",
      },
    });
  });
}

"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { faDate } from "@/lib/format";
import { setPermissionAction } from "@/app/store/users/actions";
import { CATEGORY_INFO, type Category, type StaffRow } from "./staff-types";

// SCR-25 R3: one switch per category; granting «ویرایش» asks first (W3), revoking is immediate.
export function StaffTable({ rows }: { rows: StaffRow[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [ask, setAsk] = useState<{ user: StaffRow; category: Category } | null>(null);

  const apply = (user: StaffRow, category: Category, level: "edit" | "view") =>
    start(async () => {
      const r = await setPermissionAction(user.id, category, level);
      if (!r.ok) return void toast.error(`ذخیره نشد؛ ${r.error}`);
      const label = CATEGORY_INFO.find((c) => c.key === category)!.label;
      toast.success(level === "edit" ? `مجوز ویرایش «${label}» داده شد.` : `مجوز ویرایش «${label}» لغو شد؛ این کارمند از این لحظه فقط می‌بیند.`);
      router.refresh();
    });

  const name = (u: StaffRow) => `${u.firstName ?? ""} ${u.lastName ?? ""}`.trim() || u.username || "—";
  const askLabel = ask ? CATEGORY_INFO.find((c) => c.key === ask.category)!.label : "";

  return (
    <>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>نام</TableHead>
            <TableHead>نقش</TableHead>
            {CATEGORY_INFO.map((c) => <TableHead key={c.key}>{c.label}</TableHead>)}
            <TableHead>حساب</TableHead>
            <TableHead><span className="sr-only">کنش</span></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((u) => (
            <TableRow key={u.id}>
              <TableCell>
                <div className="flex flex-col">
                  <span className="text-label">{name(u)}</span>
                  <span className="text-caption text-muted-foreground" dir="ltr">{u.username}</span>
                </div>
              </TableCell>
              <TableCell>{u.role === "manager" ? "مدیر" : "کارمند"}</TableCell>
              {u.role === "manager" ? (
                <TableCell colSpan={CATEGORY_INFO.length} className="text-muted-foreground">همه دسترسی‌ها</TableCell>
              ) : (
                CATEGORY_INFO.map((c) => {
                  const edit = u.permissions[c.key] === "edit";
                  const last = u.permissionChanges[c.key];
                  return (
                    <TableCell key={c.key}>
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-2">
                          <Switch
                            checked={edit}
                            disabled={pending}
                            aria-label={`${c.label} برای ${name(u)}`}
                            onCheckedChange={(on) => (on ? setAsk({ user: u, category: c.key }) : apply(u, c.key, "view"))}
                          />
                          <span className="text-caption">{edit ? "ویرایش" : "فقط دیدن"}</span>
                        </div>
                        {last && <span className="text-caption text-muted-foreground">{last.by} · {faDate(last.at)}</span>}
                      </div>
                    </TableCell>
                  );
                })
              )}
              <TableCell>
                <Badge variant={u.isActive ? "success" : "neutral"}>{u.isActive ? "فعال" : "غیرفعال"}</Badge>
              </TableCell>
              <TableCell>
                {u.role === "staff" && (
                  <Button asChild variant="outline" size="sm"><Link href={`/store/users/${u.id}`}>ویرایش</Link></Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <AlertDialog open={Boolean(ask)} onOpenChange={(o) => !o && setAsk(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>مجوز ویرایش «{askLabel}» داده شود؟</AlertDialogTitle>
            <AlertDialogDescription>
              {ask && name(ask.user)} از این لحظه می‌تواند «{askLabel}» را ویرایش کند. هر وقت بخواهید، می‌توانید این مجوز را لغو کنید.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>انصراف</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                if (ask) apply(ask.user, ask.category, "edit");
                setAsk(null);
              }}
            >
              دادن مجوز
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

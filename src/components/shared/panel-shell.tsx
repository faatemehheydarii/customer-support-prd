"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { panelOf } from "@/lib/panels";
import { SignOutButton } from "@/components/auth/sign-out-button";

export type NavItem = { href: string; label: string; icon?: React.ReactNode; badge?: React.ReactNode };

/** Panel shell: dark teal rail on the start side + content (design.md). */
export function PanelShell({ title, nav, userName, roleLabel, passwordHref, children }: {
  title: string;
  nav: NavItem[];
  userName?: string;
  roleLabel?: string;
  passwordHref?: string;
  children: React.ReactNode;
}) {
  const current = usePathname();
  const panel = panelOf(current);
  const { data } = authClient.useSession();
  const name = userName ?? data?.user.name;
  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
        <div className="px-5 py-5 text-title font-semibold">{title}</div>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {nav.map((item) => {
            const root = nav[0]?.href;
            const active = item.href === root ? current === root : current === item.href || current.startsWith(item.href + "/");
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-2 rounded-md border-s-4 border-transparent px-3 py-2 text-label hover:bg-sidebar-active [&_svg]:size-4",
                  active && "border-sidebar-indicator bg-sidebar-active",
                )}
              >
                {item.icon}
                <span className="flex-1">{item.label}</span>
                {item.badge}
              </Link>
            );
          })}
        </nav>
        {/* User name; sign-out here for the store panel (the admin panel has its own controls) — ENV-37 */}
        <div className="flex flex-col gap-2 border-t border-sidebar-active px-5 py-4 text-caption text-sidebar-muted-foreground">
          <div className="flex flex-col">
            <span className="truncate text-sidebar-foreground">{name ?? ""}</span>
            {roleLabel && <span>{roleLabel}</span>}
          </div>
          {panel === "store" && (
            <div className="flex items-center justify-between gap-2">
              {passwordHref && <Link href={passwordHref} className="text-sidebar-foreground hover:font-bold">تغییر رمز</Link>}
              <SignOutButton panel={panel} className="text-sidebar-foreground" />
            </div>
          )}
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-8 py-8">{children}</main>
    </div>
  );
}

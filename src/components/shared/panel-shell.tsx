"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export type NavItem = { href: string; label: string; icon?: React.ReactNode; badge?: React.ReactNode };

/** Panel shell: dark teal rail on the start side + content (design.md). */
export function PanelShell({ title, nav, userName, children }: { title: string; nav: NavItem[]; userName?: string; children: React.ReactNode }) {
  const current = usePathname();
  return (
    <div className="flex min-h-screen">
      <aside className="flex w-60 shrink-0 flex-col bg-sidebar text-sidebar-foreground">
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
        {userName && <div className="border-t border-sidebar-active px-5 py-4 text-caption text-sidebar-muted-foreground">{userName}</div>}
      </aside>
      <main className="min-w-0 flex-1 px-8 py-8">{children}</main>
    </div>
  );
}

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
  const items = nav.map((item) => {
    const root = nav[0]?.href;
    const active = item.href === root ? current === root : current === item.href || current.startsWith(item.href + "/");
    return { ...item, active };
  });
  return (
    // Desktop: dark rail on the start side. Phone: the rail becomes a top bar with a sideways-scrolling tab row (Ava, Dec 12).
    <div className="flex min-h-screen flex-col md:flex-row">
      <aside className="flex shrink-0 flex-col bg-sidebar text-sidebar-foreground md:sticky md:top-0 md:h-screen md:w-64">
        <div className="flex items-center justify-between gap-3 px-5 pb-3 pt-4 md:px-6 md:pb-5 md:pt-5">
          <span className="text-title font-semibold">{title}</span>
          {panel === "store" && (
            <span className="flex items-center gap-4 text-caption md:hidden">
              {passwordHref && <Link href={passwordHref} className="text-sidebar-foreground underline-offset-4 hover:underline">تغییر رمز</Link>}
              <SignOutButton panel={panel} className="text-sidebar-foreground" />
            </span>
          )}
        </div>
        <nav className="flex items-center gap-1 overflow-x-auto px-5 pb-3 [scrollbar-width:none] max-md:[mask-image:linear-gradient(to_left,transparent,black_32px)] md:flex-1 md:flex-col md:overflow-visible md:pb-0 [&::-webkit-scrollbar]:hidden">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={item.active ? "page" : undefined}
              className={cn(
                "relative flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2 text-label text-sidebar-muted-foreground transition-colors hover:bg-sidebar-active hover:text-sidebar-foreground md:rounded-xl md:py-2.5 [&_svg]:size-[18px]",
                item.active && "bg-sidebar-active text-sidebar-foreground max-md:bg-lime max-md:text-foreground",
              )}
            >
              {/* Active marker: a short lime bar inside the item, never a bent border (it showed a pointed edge on the curve). */}
              {item.active && <span aria-hidden className="absolute inset-y-2.5 start-0 hidden w-1 rounded-full bg-sidebar-indicator md:block" />}
              {item.icon}
              <span className="whitespace-nowrap md:flex-1">{item.label}</span>
              {item.badge}
            </Link>
          ))}
        </nav>
        {/* User name; sign-out here for the store panel (the admin panel has its own controls) — ENV-37 */}
        <div className="hidden flex-col gap-3 border-t border-sidebar-active px-6 py-5 text-caption text-sidebar-muted-foreground md:flex">
          <div className="flex flex-col">
            <span className="truncate text-sidebar-foreground">{name ?? ""}</span>
            {roleLabel && <span>{roleLabel}</span>}
          </div>
          {panel === "store" && (
            <div className="flex items-center justify-between gap-2">
              {passwordHref && <Link href={passwordHref} className="text-sidebar-foreground hover:underline">تغییر رمز</Link>}
              <SignOutButton panel={panel} className="text-sidebar-foreground" />
            </div>
          )}
        </div>
      </aside>
      <main className="min-w-0 flex-1 px-5 py-6 sm:px-8 md:px-10 md:py-10">{children}</main>
    </div>
  );
}

// The two staff panels (PRD-05 §5.4, PRD-07 §7.6). Shared by proxy, login pages and the shell.
export type Panel = "admin" | "store";

export const PANELS: Record<Panel, { home: string; loginTitle: string }> = {
  admin: { home: "/admin", loginTitle: "ورود به پنل ادمین" },
  store: { home: "/store", loginTitle: "ورود به پنل مدیریت فروشگاه" },
};

export function panelOf(path: string): Panel | null {
  if (path === "/admin" || path.startsWith("/admin/")) return "admin";
  if (path === "/store" || path.startsWith("/store/")) return "store";
  return null;
}

type RoleFields = { isSupportAdmin?: boolean | null; storeRole?: string | null; isActive?: boolean | null };
export function canEnter(panel: Panel, u: RoleFields) {
  if (u.isActive === false) return false;
  return panel === "admin" ? !!u.isSupportAdmin : !!u.storeRole;
}

/** Only same-site panel paths are allowed as a return address. */
export function safeNext(next: string | null | undefined, panel: Panel) {
  return next && panelOf(next) === panel && !next.startsWith("//") ? next : PANELS[panel].home;
}

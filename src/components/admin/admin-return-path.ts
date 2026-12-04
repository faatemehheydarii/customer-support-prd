export function getSafeAdminNextPath(value: unknown): string {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) {
    return "/admin";
  }

  const target = new URL(value, "https://admin.invalid");
  if (target.origin !== "https://admin.invalid" || (target.pathname !== "/admin" && !target.pathname.startsWith("/admin/"))) {
    return "/admin";
  }

  return `${target.pathname}${target.search}${target.hash}`;
}

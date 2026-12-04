import { describe, expect, it } from "vitest";
import { getSafeAdminNextPath } from "./admin-return-path";

describe("getSafeAdminNextPath", () => {
  it("preserves an internal admin route and its query", () => {
    expect(getSafeAdminNextPath("/admin/conversations/c-1?view=closed")).toBe(
      "/admin/conversations/c-1?view=closed",
    );
  });

  it.each(["https://example.com", "//example.com", "/store", "/admin/../store", "/admin\\login"])(
    "rejects a non-admin or external path: %s",
    (path) => {
      expect(getSafeAdminNextPath(path)).toBe("/admin");
    },
  );
});

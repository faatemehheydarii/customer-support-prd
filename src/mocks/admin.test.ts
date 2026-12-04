import { describe, expect, it } from "vitest";
import { filterActionQueue } from "@/domain/admin/action-queue";
import { mockAdminConversationDetails, mockAdminQueue } from "./admin";

describe("admin conversation fixtures", () => {
  it("provides a detail fixture for every queue row visible in the open or closed views", () => {
    const details = new Set(mockAdminConversationDetails.map((detail) => detail.routeKey));
    const filters = { assignee: "all" as const, query: "" };
    const visibleRows = [
      ...filterActionQueue(mockAdminQueue, { ...filters, view: "all" }),
      ...filterActionQueue(mockAdminQueue, { ...filters, view: "closed" }),
    ];

    expect(visibleRows.length).toBeGreaterThan(0);
    expect(visibleRows.every((item) => details.has(item.routeKey))).toBe(true);
  });
});

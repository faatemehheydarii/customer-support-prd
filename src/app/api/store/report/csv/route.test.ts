import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  AccessError: class extends Error {
    constructor(public status: 401 | 403) {
      super();
    }
  },
  eventsCsv: vi.fn(),
  requireStoreManager: vi.fn(),
}));

vi.mock("@/server/store/report", () => ({ eventsCsv: mocks.eventsCsv }));
vi.mock("@/server/auth/guards", () => ({
  AccessError: mocks.AccessError,
  requireStoreManager: mocks.requireStoreManager,
  withAccess: async (run: () => Promise<Response>) => {
    try {
      return await run();
    } catch (error) {
      if (error instanceof mocks.AccessError) return new Response(null, { status: error.status });
      throw error;
    }
  },
}));

import { GET } from "./route";

describe("GET /api/store/report/csv", () => {
  beforeEach(() => {
    mocks.requireStoreManager.mockReset().mockResolvedValue({ id: "manager-1" });
    mocks.eventsCsv.mockReset().mockResolvedValue("occurred_at,type\n");
  });

  it("requires a manager before exporting the selected inclusive Tehran range", async () => {
    const response = await GET(new Request("http://localhost/api/store/report/csv?from=2026-12-01&to=2026-12-04"));

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("text/csv");
    expect(response.headers.get("content-disposition")).toContain("store-report-2026-12-01-2026-12-04.csv");
    expect(await response.text()).toContain("occurred_at");
    expect(mocks.eventsCsv).toHaveBeenCalledWith(
      new Date("2026-12-01T00:00:00+03:30"),
      new Date("2026-12-05T00:00:00+03:30"),
    );
  });

  it("rejects invalid ranges without exporting", async () => {
    const response = await GET(new Request("http://localhost/api/store/report/csv?from=2026-02-31&to=2026-03-01"));

    expect(response.status).toBe(400);
    expect(mocks.eventsCsv).not.toHaveBeenCalled();
  });

  it("does not export for a non-manager", async () => {
    mocks.requireStoreManager.mockRejectedValue(new mocks.AccessError(403));

    const response = await GET(new Request("http://localhost/api/store/report/csv?from=2026-12-01&to=2026-12-04"));

    expect(response.status).toBe(403);
    expect(mocks.eventsCsv).not.toHaveBeenCalled();
  });
});

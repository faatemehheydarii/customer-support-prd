import { afterEach, describe, expect, it, vi } from "vitest";

const signOut = vi.hoisted(() => vi.fn());
vi.mock("@/lib/auth-client", () => ({
  authClient: { signOut },
}));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

import { performAdminLogout } from "./admin-logout-button";

describe("performAdminLogout", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    signOut.mockReset();
  });

  it("clears the browser session marker only after sign-out succeeds", async () => {
    const values = new Map([[ "admin-session-active", "true" ]]);
    const sessionStorage = {
      getItem: (key: string) => values.get(key) ?? null,
      removeItem: (key: string) => values.delete(key),
    };
    vi.stubGlobal("window", { sessionStorage });
    signOut.mockResolvedValue({ error: null });

    await expect(performAdminLogout()).resolves.toBe(true);
    expect(values.has("admin-session-active")).toBe(false);
  });

  it("retains the marker when sign-out fails", async () => {
    const values = new Map([[ "admin-session-active", "true" ]]);
    const sessionStorage = {
      getItem: (key: string) => values.get(key) ?? null,
      removeItem: (key: string) => values.delete(key),
    };
    vi.stubGlobal("window", { sessionStorage });
    signOut.mockResolvedValue({ error: new Error("failed") });

    await expect(performAdminLogout()).resolves.toBe(false);
    expect(values.get("admin-session-active")).toBe("true");
  });
});

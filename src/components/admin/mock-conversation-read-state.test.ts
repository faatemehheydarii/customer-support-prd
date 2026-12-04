import { afterEach, describe, expect, it, vi } from "vitest";
import { isMockConversationRead, markMockConversationRead } from "./mock-conversation-read-state";

describe("mock conversation read state", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("clears the unread marker only for the administrator who opened it", () => {
    const values = new Map<string, string>();
    const localStorage = {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
    };
    const dispatchEvent = vi.fn();
    vi.stubGlobal("window", { localStorage, dispatchEvent });

    markMockConversationRead("admin-a", "c-2481");

    expect(isMockConversationRead("admin-a", "c-2481")).toBe(true);
    expect(isMockConversationRead("admin-b", "c-2481")).toBe(false);
    expect(dispatchEvent).toHaveBeenCalledOnce();
  });
});

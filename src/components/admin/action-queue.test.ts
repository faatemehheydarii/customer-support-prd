import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn() }) }));

import { ActionQueue } from "./action-queue";

describe("ActionQueue data states", () => {
  it.each(["loading", "error"] as const)("does not render an empty-queue message while %s", (loadState) => {
    const markup = renderToStaticMarkup(createElement(ActionQueue, { items: [], loadState }));

    expect(markup).not.toContain("فعلاً درخواستی منتظر رسیدگی نیست.");
    if (loadState === "loading") {
      expect(markup).toContain("در حال بارگذاری صف");
    } else {
      expect(markup).toContain("صف بارگذاری نشد. دوباره تلاش کنید.");
    }
  });
});

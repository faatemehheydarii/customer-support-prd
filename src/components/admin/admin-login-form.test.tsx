import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/auth-client", () => ({
  authClient: { signIn: { username: vi.fn() } },
}));

import { AdminLoginForm } from "./admin-login-form";

describe("AdminLoginForm", () => {
  it("renders the exact login labels and help text", () => {
    const markup = renderToStaticMarkup(createElement(AdminLoginForm, { nextPath: "/admin" }));

    expect(markup).toContain("ورود به پنل ادمین");
    expect(markup).toContain("نام کاربری");
    expect(markup).toContain("رمز عبور");
    expect(markup).toContain("برای دریافت حساب یا رمز تازه با تیم محصول تماس بگیرید.");
    expect(markup).toContain(">ورود</button>");
  });
});

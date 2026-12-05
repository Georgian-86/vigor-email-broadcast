import { afterEach, describe, expect, it, vi } from "vitest";
import DevUiPage from "@/app/dev/ui/page";

describe("/dev/ui", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("is a 404 in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    expect(() => DevUiPage()).toThrow(/NEXT_HTTP_ERROR_FALLBACK;404/);
  });

  it("renders the inventory outside production", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(DevUiPage()).toBeTruthy();
  });
});

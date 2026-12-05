import { describe, expect, it, vi } from "vitest";
import { rejectSignIn } from "@/lib/auth/reject";

describe("rejectSignIn", () => {
  it("signs out, removes the profile and redirects to /login?error=domain", async () => {
    const signOut = vi.fn().mockResolvedValue({ error: null });
    const removeProfile = vi.fn().mockResolvedValue(undefined);
    const res = await rejectSignIn({
      supabase: { auth: { signOut } },
      userId: "u1",
      baseUrl: "https://app.example.com",
      removeProfile,
    });
    expect(signOut).toHaveBeenCalledOnce();
    expect(removeProfile).toHaveBeenCalledWith("u1");
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe("https://app.example.com/login?error=domain");
  });
  it("logs a signOut error and still removes the profile", async () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const removeProfile = vi.fn().mockResolvedValue(undefined);
    await rejectSignIn({
      supabase: { auth: { signOut: vi.fn().mockResolvedValue({ error: { message: "boom" } }) } },
      userId: "u1",
      baseUrl: "https://app.example.com",
      removeProfile,
    });
    expect(spy).toHaveBeenCalledWith(expect.stringContaining("signOut"), "boom");
    expect(removeProfile).toHaveBeenCalled();
    spy.mockRestore();
  });
});

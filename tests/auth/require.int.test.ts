import { afterAll, beforeEach, describe, expect, it } from "vitest";
import { ForbiddenError, resolveUser, assertAdmin } from "@/lib/auth/require";
import { closeDb, createUser, resetDb } from "../helpers/db";

const devEnv = (email: string, role?: string) => ({
  NODE_ENV: "test",
  AUTH_DEV_USER_EMAIL: email,
  ...(role ? { AUTH_DEV_USER_ROLE: role } : {}),
});
const noSession = async () => null;

beforeEach(async () => {
  await resetDb();
});
afterAll(closeDb);

describe("resolveUser", () => {
  it("returns the profile for a session user", async () => {
    const id = await createUser("rep@vigor.com");
    const u = await resolveUser(async () => ({ id, email: "rep@vigor.com" }), {});
    expect(u).toEqual({ id, email: "rep@vigor.com", role: "rep" });
  });
  it("returns the admin role", async () => {
    const id = await createUser("boss@vigor.com", "admin");
    const u = await resolveUser(async () => ({ id, email: "boss@vigor.com" }), {});
    expect(u?.role).toBe("admin");
  });
  it("is null with no session", async () => {
    expect(await resolveUser(noSession, {})).toBeNull();
  });
  it("is null when the session user has no profile", async () => {
    const u = await resolveUser(
      async () => ({ id: "00000000-0000-0000-0000-000000000000", email: "ghost@vigor.com" }),
      {},
    );
    expect(u).toBeNull();
  });
  it("dev bypass creates a rep profile when missing and skips the session", async () => {
    let called = false;
    const u = await resolveUser(async () => {
      called = true;
      return null;
    }, devEnv("dev@vigor.com"));
    expect(called).toBe(false);
    expect(u).toMatchObject({ email: "dev@vigor.com", role: "rep" });
    const again = await resolveUser(noSession, devEnv("dev@vigor.com"));
    expect(again?.id).toBe(u?.id);
  });
  it("dev bypass honours AUTH_DEV_USER_ROLE=admin, including for an existing rep", async () => {
    const id = await createUser("dev@vigor.com");
    const u = await resolveUser(noSession, devEnv("dev@vigor.com", "admin"));
    expect(u).toEqual({ id, email: "dev@vigor.com", role: "admin" });
  });
  it("dev bypass is ignored in production (falls back to the session)", async () => {
    const id = await createUser("rep@vigor.com");
    const u = await resolveUser(async () => ({ id, email: "rep@vigor.com" }), {
      NODE_ENV: "production",
    });
    expect(u?.id).toBe(id);
  });
  it("dev bypass throws in production when the env var is set", async () => {
    await expect(
      resolveUser(noSession, { NODE_ENV: "production", AUTH_DEV_USER_EMAIL: "dev@vigor.com" }),
    ).rejects.toThrow(/AUTH_DEV_USER_EMAIL/);
  });
});

describe("assertAdmin", () => {
  it("throws ForbiddenError (403) for reps", () => {
    try {
      assertAdmin({ id: "x", email: "x", role: "rep" });
      expect.unreachable();
    } catch (e) {
      expect(e).toBeInstanceOf(ForbiddenError);
      expect((e as ForbiddenError).status).toBe(403);
    }
  });
  it("passes admins", () => {
    expect(() => assertAdmin({ id: "x", email: "x", role: "admin" })).not.toThrow();
  });
});

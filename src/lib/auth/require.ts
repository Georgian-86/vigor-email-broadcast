import { redirect } from "next/navigation";
import { withService } from "@/lib/db/server";
import { assertNoDevAuthInProduction, devAuthEmail } from "@/lib/auth/dev";
import type { UserRole } from "@/lib/db/types";

export interface AuthUser {
  id: string;
  email: string;
  role: UserRole;
}

export class ForbiddenError extends Error {
  readonly status = 403;
  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

type Env = Record<string, string | undefined>;
type SessionUser = { id: string; email?: string | null };

async function devUser(email: string, env: Env): Promise<AuthUser> {
  const role: UserRole = env.AUTH_DEV_USER_ROLE === "admin" ? "admin" : "rep";
  return withService(async (c) => {
    let id = (await c.query<{ id: string }>("select id from auth.users where lower(email) = $1", [email]))
      .rows[0]?.id;
    if (!id) {
      // handle_new_user trigger creates the profile row.
      id = (await c.query<{ id: string }>("insert into auth.users (email) values ($1) returning id", [email]))
        .rows[0].id;
    }
    await c.query("update profiles set role = $2 where id = $1 and role <> $2", [id, role]);
    return { id, email, role };
  });
}

/**
 * Non-redirecting core of requireUser. `getSessionUser` reads the Supabase session
 * (not called under the dev bypass). Returns null when unauthenticated or the
 * session's user has no profile row.
 */
export async function resolveUser(
  getSessionUser: () => Promise<SessionUser | null>,
  env: Env = process.env,
): Promise<AuthUser | null> {
  assertNoDevAuthInProduction(env);
  const dev = devAuthEmail(env);
  if (dev) return devUser(dev, env);

  const session = await getSessionUser();
  if (!session) return null;
  return withService(async (c) => {
    const { rows } = await c.query<AuthUser>("select id, email, role from profiles where id = $1", [
      session.id,
    ]);
    return rows[0] ?? null;
  });
}

async function supabaseSessionUser(): Promise<SessionUser | null> {
  const { createSupabaseServerClient } = await import("@/lib/supabase/server");
  const supabase = await createSupabaseServerClient();
  const { data } = await supabase.auth.getUser();
  return data.user;
}

/** Current user, or redirect to /login. */
export async function requireUser(): Promise<AuthUser> {
  const user = await resolveUser(supabaseSessionUser);
  if (!user) redirect("/login");
  return user;
}

export function assertAdmin(user: AuthUser): void {
  if (user.role !== "admin") throw new ForbiddenError();
}

/** Current admin user; throws ForbiddenError (403) for reps. */
export async function requireAdmin(): Promise<AuthUser> {
  const user = await requireUser();
  assertAdmin(user);
  return user;
}

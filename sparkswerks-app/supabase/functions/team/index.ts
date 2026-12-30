// Team accounts for Sparkswerks Business Suite.
//
// The browser cannot create or remove accounts itself; it asks this function,
// which checks who is asking and then uses the service role. Deployed with
// verify_jwt off because `status` and `setup` are called before anyone is
// signed in; every other action checks the caller's token here.

import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const reply = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });

// Errors the user should read. Returned with 200 so the app can show the message.
const fail = (error: string) => reply({ error });

const MIN_PASSWORD = 8;
const clean = (v: unknown, max = 200) => String(v ?? "").trim().slice(0, max);
const validEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

const sha256 = async (text: string) => {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
};

const adminCount = async () => {
  const { count, error } = await db.from("team_members").select("user_id", { count: "exact", head: true }).eq("role", "admin");
  if (error) throw error;
  return count ?? 0;
};

// The signed-in caller and their team row, or null.
const whoIs = async (req: Request) => {
  const token = (req.headers.get("Authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await db.auth.getUser(token);
  if (error || !data.user) return null;
  const { data: member } = await db.from("team_members").select("*").eq("user_id", data.user.id).maybeSingle();
  return member ?? null;
};

const createMember = async (input: Record<string, unknown>, role: string, mustChange: boolean) => {
  const email = clean(input.email).toLowerCase();
  const name = clean(input.name, 80);
  const password = String(input.password ?? "");
  if (!validEmail(email)) return { error: "Enter a valid email address." };
  if (password.length < MIN_PASSWORD) return { error: `The password needs at least ${MIN_PASSWORD} characters.` };
  const { data, error } = await db.auth.admin.createUser({ email, password, email_confirm: true });
  if (error || !data.user) {
    const taken = /already|registered|exists/i.test(error?.message ?? "");
    return { error: taken ? "There is already an account with that email." : "The account could not be created." };
  }
  const { error: rowError } = await db.from("team_members").insert({ user_id: data.user.id, email, name, role, must_change_password: mustChange });
  if (rowError) {
    await db.auth.admin.deleteUser(data.user.id);
    return { error: "The account could not be created." };
  }
  return { ok: true };
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return reply({ error: "Method not allowed" }, 405);

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return reply({ error: "Bad request" }, 400);
  }
  const action = clean(body.action, 40);

  try {
    if (action === "status") return reply({ needsSetup: (await adminCount()) === 0 });

    if (action === "setup") {
      if ((await adminCount()) > 0) return fail("This app has already been set up. Sign in instead.");
      const hash = await sha256(clean(body.code, 100));
      const { data: code } = await db.from("setup_codes").select("code_hash").eq("code_hash", hash).maybeSingle();
      if (!code) return fail("That setup code is not right.");
      const made = await createMember(body, "admin", false);
      if (made.error) return fail(made.error);
      await db.from("setup_codes").delete().neq("code_hash", "");
      return reply({ ok: true });
    }

    const me = await whoIs(req);
    if (!me) return reply({ error: "Not signed in" }, 401);

    if (action === "password_changed") {
      await db.from("team_members").update({ must_change_password: false }).eq("user_id", me.user_id);
      return reply({ ok: true });
    }

    if (me.role !== "admin") return reply({ error: "Only an administrator can manage the team." }, 403);

    if (action === "list") {
      const { data, error } = await db.from("team_members").select("user_id, email, name, role, must_change_password, created_at").order("created_at");
      if (error) throw error;
      return reply({ members: data });
    }

    if (action === "add") {
      const role = body.role === "admin" ? "admin" : "technician";
      const made = await createMember(body, role, true);
      return made.error ? fail(made.error) : reply({ ok: true });
    }

    const userId = clean(body.user_id, 60);
    const { data: target } = await db.from("team_members").select("*").eq("user_id", userId).maybeSingle();
    if (!target) return fail("That person is no longer on the team.");

    if (action === "remove") {
      if (target.user_id === me.user_id) return fail("You cannot remove your own account.");
      const { error } = await db.auth.admin.deleteUser(target.user_id);
      if (error) throw error;
      return reply({ ok: true });
    }

    if (action === "reset") {
      const password = String(body.password ?? "");
      if (password.length < MIN_PASSWORD) return fail(`The password needs at least ${MIN_PASSWORD} characters.`);
      const { error } = await db.auth.admin.updateUserById(target.user_id, { password });
      if (error) throw error;
      await db.from("team_members").update({ must_change_password: true }).eq("user_id", target.user_id);
      return reply({ ok: true });
    }

    return reply({ error: "Unknown action" }, 400);
  } catch (err) {
    console.error(err);
    return reply({ error: "Something went wrong. Try again." }, 500);
  }
});

import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  createScopedAdminClient,
  createServerKeyFetch,
  detectAnonKeyMistake,
  resolveBranchServerConfig,
} from "@/lib/server-branch-resolver";

/**
 * POST /api/admin/invite-user
 * Strictly isolates Central Admin DB vs Branch Academic DB credentials.
 * Also returns a real one-time `actionLink` (generated server-side) so admins
 * can copy & share it directly even if Supabase's default SMTP rate-limits
 * or delays the email.
 */
export async function POST(req: Request): Promise<NextResponse> {
  try {
    const body = (await req.json()) as {
      email?: unknown;
      displayName?: unknown;
      role?: unknown;
      mode?: unknown;
      password?: unknown;
      branchSlug?: unknown;
      branchName?: unknown;
      targetSupabaseUrl?: unknown;
      redirectOrigin?: unknown;
    };

    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
    const role =
      body.role === "central_admin"
        ? "central_admin"
        : body.role === "owner" || body.role === "principal"
          ? body.role
          : "teacher";
    const mode = body.mode === "set_password" ? "set_password" : "email_invite";
    const password = typeof body.password === "string" ? body.password.trim() : "";
    const branchSlug = typeof body.branchSlug === "string" ? body.branchSlug.trim() : "";
    const branchName = typeof body.branchName === "string" ? body.branchName.trim() : "";
    const targetSupabaseUrl =
      typeof body.targetSupabaseUrl === "string" ? body.targetSupabaseUrl.trim().replace(/\/+$/, "") : "";
    const rawOrigin =
      typeof body.redirectOrigin === "string" && /^https?:\/\//.test(body.redirectOrigin)
        ? body.redirectOrigin.replace(/\/+$/, "")
        : "";
    const envOrigin = (process.env["NEXT_PUBLIC_APP_URL"] ?? "").trim().replace(/\/+$/, "");
    const headerOrigin = (req.headers.get("origin") ?? "").trim().replace(/\/+$/, "");
    const forwardedHost = req.headers.get("x-forwarded-host") || req.headers.get("host") || "";
    const forwardedProto = req.headers.get("x-forwarded-proto") || "https";
    const inferredOrigin = forwardedHost ? `${forwardedProto}://${forwardedHost}` : "";
    const origin =
      (envOrigin && /^https?:\/\//.test(envOrigin) ? envOrigin : "") ||
      rawOrigin ||
      (headerOrigin && /^https?:\/\//.test(headerOrigin) ? headerOrigin : "") ||
      inferredOrigin;

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(email) || displayName.length < 2) {
      return NextResponse.json(
        { ok: false, message: "Enter a valid email address and full name." },
        { status: 400 },
      );
    }

    if (mode === "set_password" && password.length < 8) {
      return NextResponse.json(
        { ok: false, message: "Initial password must be at least 8 characters long." },
        { status: 400 },
      );
    }

    const isCentral = role === "central_admin";
    let supabaseUrl = "";
    let serviceRoleKey = "";
    let envVarHint = "";

    if (isCentral) {
      supabaseUrl =
        process.env["CENTRAL_SUPABASE_URL"] || process.env["NEXT_PUBLIC_CENTRAL_SUPABASE_URL"] || "";
      serviceRoleKey = process.env["CENTRAL_SUPABASE_SERVICE_ROLE_KEY"] || "";
      envVarHint = "CENTRAL_SUPABASE_SERVICE_ROLE_KEY";
      if (!supabaseUrl || !serviceRoleKey) {
        return NextResponse.json(
          {
            ok: false,
            configured: false,
            message:
              "Missing Central Admin DB server env var(s): NEXT_PUBLIC_CENTRAL_SUPABASE_URL and CENTRAL_SUPABASE_SERVICE_ROLE_KEY.",
          },
          { status: 503 },
        );
      }
    } else {
      const resolved = await resolveBranchServerConfig({
        branchSlug: branchSlug || undefined,
        targetSupabaseUrl: targetSupabaseUrl || undefined,
      });
      supabaseUrl = resolved.supabaseUrl;
      serviceRoleKey = resolved.serviceRoleKey ?? "";
      envVarHint = resolved.serviceRoleEnvVar;
      if (!supabaseUrl || !serviceRoleKey) {
        return NextResponse.json(
          {
            ok: false,
            configured: false,
            envVarNeeded: envVarHint,
            message: `Add this server-only secret key for "${resolved.name}" (${resolved.host || "branch DB"}) in .env.local or your hosting env, then restart the server: ${envVarHint}=<sb_secret-from-${resolved.host || "branch"}>. (Or invite ${email} directly inside ${resolved.host || "that branch"}'s Supabase Dashboard → Authentication → Users.)`,
          },
          { status: 503 },
        );
      }
    }

    if (detectAnonKeyMistake(serviceRoleKey)) {
      return NextResponse.json(
        {
          ok: false,
          configured: false,
          message: `${envVarHint} is currently set to a public/anon key (not a service_role secret key). In Supabase Dashboard → Project Settings → API Keys, copy the "service_role" (or "sb_secret_...") key into ${envVarHint} and restart the server.`,
        },
        { status: 400 },
      );
    }

    const admin = isCentral
      ? createClient(supabaseUrl, serviceRoleKey, {
          global: { fetch: createServerKeyFetch(serviceRoleKey) },
          auth: { persistSession: false, autoRefreshToken: false, storage: undefined },
        })
      : createScopedAdminClient(supabaseUrl, serviceRoleKey);

    const branchQuery = !isCentral && branchSlug ? `?branch=${encodeURIComponent(branchSlug)}` : "";
    const redirectTo = origin ? `${origin}/auth/set-password${branchQuery}` : undefined;
    let userId: string | null = null;
    let actionLink: string | undefined;
    let message = "";

    if (mode === "set_password") {
      const { data: created, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { display_name: displayName, role, branch_slug: branchSlug || undefined },
      });
      if (error || !created.user) {
        return NextResponse.json(
          { ok: false, message: error?.message ?? "Could not create user account." },
          { status: 400 },
        );
      }
      userId = created.user.id;
      message = `Account created for ${email} with the password set by admin. They can sign in right away.`;
    } else {
      const inviteOpts: { redirectTo?: string; data: Record<string, string | undefined> } = {
        data: {
          display_name: displayName,
          role,
          branch_slug: branchSlug || undefined,
          branch_name: branchName || undefined,
        },
      };
      if (redirectTo) inviteOpts.redirectTo = redirectTo;

      // Try sending the real email invite first
      const { data: invited, error: inviteError } = await admin.auth.admin.inviteUserByEmail(
        email,
        inviteOpts,
      );

      if (!inviteError && invited.user) {
        userId = invited.user.id;
        message = `Invite created for ${email}. Check Spam/Junk if using Supabase's default SMTP (limited to ~2 emails/hour). You can also share the direct setup link below.`;
        // Also generate a direct one-time recovery link as a guaranteed fallback
        const gen = await admin.auth.admin.generateLink(
          redirectTo
            ? { type: "recovery", email, options: { redirectTo } }
            : { type: "recovery", email },
        );
        if (!gen.error && gen.data?.properties?.action_link) {
          actionLink = gen.data.properties.action_link;
        }
      } else {
        const errText = inviteError?.message ?? "";
        const alreadyExists = /already|exists|registered/i.test(errText);

        if (!alreadyExists) {
          return NextResponse.json(
            {
              ok: false,
              message: errText || "Could not send invitation email. Verify SMTP settings and API key.",
            },
            { status: 400 },
          );
        }

        // User already exists -> generate a real one-time password-setup link + try sending email
        const gen = await admin.auth.admin.generateLink(
          redirectTo
            ? { type: "recovery", email, options: { redirectTo } }
            : { type: "recovery", email },
        );
        if (gen.error || !gen.data?.properties?.action_link) {
          return NextResponse.json(
            {
              ok: false,
              message: gen.error?.message ?? "Account exists, but could not generate setup link.",
            },
            { status: 400 },
          );
        }
        actionLink = gen.data.properties.action_link;
        userId = gen.data.user?.id ?? null;

        // Best-effort email send (don't fail if Supabase SMTP rate-limits)
        await admin.auth.resetPasswordForEmail(
          email,
          redirectTo ? { redirectTo } : undefined,
        );

        message = `${email} already has an account. Email delivery via default Supabase SMTP may be delayed or go to Spam — copy and send this direct one-time Password Setup Link right now:`;
      }
    }

    if (userId) {
      if (isCentral) {
        await admin
          .from("central_admins")
          .upsert({ user_id: userId, display_name: displayName, email, is_active: true });
      } else {
        await admin
          .from("profiles")
          .upsert({ id: userId, display_name: displayName, is_active: true });
        await admin
          .from("user_roles")
          .upsert({ user_id: userId, role }, { onConflict: "user_id,role" });
      }
    }

    return NextResponse.json({
      ok: true,
      userId,
      email,
      role,
      mode,
      requestedRedirectTo: redirectTo,
      actionLink,
      message,
    });
  } catch (err) {
    return NextResponse.json(
      { ok: false, message: err instanceof Error ? err.message : "Unexpected server error." },
      { status: 500 },
    );
  }
}

"use client";

import { useEffect, useState } from "react";
import type { ReactElement, SyntheticEvent } from "react";
import { useNavigate } from "@/hooks/use-navigate";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { uiCopy } from "@/lib/i18n";
import type { Language } from "@/lib/i18n";
import { ensureDemoSeed } from "@/lib/teachers.functions";
import { OwlMark } from "@/components/wonder/shared";

export function SignInPage(): ReactElement {
  const navigate = useNavigate();
  const runSeed = ensureDemoSeed;
  const [language, setLanguage] = useState<Language>("en");
  const [setup, setSetup] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const t = uiCopy[language];

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        await runSeed();
      } catch {
        // Non-blocking: first-owner setup still works if demo seed is skipped.
      }
      const { data } = await supabase.rpc("is_first_owner_setup");
      if (active) {
        setSetup(Boolean(data));
      }
    })();
    return () => {
      active = false;
    };
  }, [runSeed]);

  async function submit(event: SyntheticEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    if (setup) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: window.location.origin,
          data: { display_name: displayName },
        },
      });
      if (error !== null) {
        setMessage(error.message);
      } else if (data.session === null) {
        setMessage(t.confirm);
      } else {
        await navigate({ to: "/owner" });
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error !== null) {
        setMessage(error.message);
      } else if (data.user !== null) {
        const { data: profile } = await supabase
          .from("profiles")
          .select("is_active")
          .eq("id", data.user.id)
          .maybeSingle();
        if (profile?.is_active === false) {
          await supabase.auth.signOut();
          setMessage("This account is inactive. Please ask the school owner to reactivate it.");
          setBusy(false);
          return;
        }
        const { data: roles } = await supabase
          .from("user_roles")
          .select("role")
          .eq("user_id", data.user.id);
        if (roles?.some((item) => item.role === "owner") === true) {
          await navigate({ to: "/owner" });
        } else if (roles?.some((item) => item.role === "teacher") === true) {
          await navigate({ to: "/teacher" });
        } else {
          await supabase.auth.signOut();
          setMessage("This account has no active school role. Ask the owner for access.");
        }
      }
    }
    setBusy(false);
  }

  return (
    <main className="ww-page flex min-h-screen items-center px-5 py-10 lg:px-14">
      <div className="mx-auto grid w-full max-w-6xl gap-12 lg:grid-cols-[1.05fr_.95fr] lg:items-center">
        <section className="max-w-xl">
          <div className="mb-7 flex items-center gap-4 text-primary">
            <OwlMark className="h-14 w-14" />
            <span className="text-xs font-semibold uppercase tracking-[0.18em]">
              The Centennial Game Lab
            </span>
          </div>
          <p className="text-sm font-semibold text-secondary-foreground">{t.greeting}</p>
          <h1 className="ww-display mt-3 text-5xl leading-tight text-foreground sm:text-6xl">
            {t.brand}
            <br />
            <span className="text-secondary-foreground">{t.learningLab}</span>
          </h1>
          <p className="mt-5 max-w-md text-lg text-muted-foreground">{t.subtitle}</p>
          <div className="mt-9 flex flex-wrap gap-3">
            {t.chips.map((item) => (
              <span
                key={item}
                className="rounded-full border border-border bg-card px-4 py-2 text-sm text-foreground"
              >
                {item}
              </span>
            ))}
          </div>
          <p className="mt-10 max-w-sm text-sm text-muted-foreground">{t.safe}</p>
        </section>

        <section className="ww-panel mx-auto w-full max-w-md p-7 shadow-sm sm:p-9">
          <div className="flex items-start justify-between gap-5">
            <div>
              <p className="text-sm font-medium text-primary">Wonder World Preschool</p>
              <h2 className="ww-display mt-2 text-3xl text-foreground">
                {setup ? t.setup : t.signIn}
              </h2>
              <p className="mt-2 text-sm text-muted-foreground">{t.today}</p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setLanguage(language === "en" ? "hi" : "en");
              }}
              aria-label="Change language"
            >
              {t.languageToggle}
            </Button>
          </div>
          <form
            className="mt-7 space-y-4"
            onSubmit={(event) => {
              void submit(event);
            }}
          >
            {setup && (
              <label className="block text-sm font-medium">
                {t.name}
                <input
                  className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
                  value={displayName}
                  onChange={(event) => {
                    setDisplayName(event.target.value);
                  }}
                  required
                  autoComplete="name"
                />
              </label>
            )}
            <label className="block text-sm font-medium">
              {t.email}
              <input
                className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
                type="email"
                value={email}
                onChange={(event) => {
                  setEmail(event.target.value);
                }}
                required
                autoComplete="email"
              />
            </label>
            <label className="block text-sm font-medium">
              {t.password}
              <input
                className="mt-2 h-12 w-full rounded-md border border-input bg-background px-3 text-base outline-none focus:ring-2 focus:ring-ring"
                type="password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                }}
                required
                minLength={8}
                autoComplete={setup ? "new-password" : "current-password"}
              />
            </label>
            {message !== "" && (
              <p role="status" className="rounded-md bg-muted px-3 py-2 text-sm text-foreground">
                {message}
              </p>
            )}
            <Button className="h-12 w-full text-base" disabled={busy}>
              {busy ? "…" : t.enter}
              <ArrowRight />
            </Button>
          </form>

          <div className="mt-6 rounded-lg border border-border bg-muted/50 p-4 text-xs">
            <p className="font-semibold text-foreground">Demo accounts</p>
            <div className="mt-2 space-y-2 text-muted-foreground">
              <div className="flex items-center justify-between gap-2">
                <span>
                  Owner: <strong className="text-foreground">owner@wonderworld.demo</strong>
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2 text-xs"
                  onClick={() => {
                    setSetup(false);
                    setEmail("owner@wonderworld.demo");
                    setPassword("WonderLab#2026!");
                  }}
                >
                  Use
                </Button>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span>
                  Teacher: <strong className="text-foreground">teacher@wonderworld.demo</strong>
                </span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="h-7 px-2 text-xs"
                  onClick={() => {
                    setSetup(false);
                    setEmail("teacher@wonderworld.demo");
                    setPassword("WonderLab#2026!");
                  }}
                >
                  Use
                </Button>
              </div>
              <p>
                Password: <strong className="text-foreground">WonderLab#2026!</strong>
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
import { getActiveBranchConfig, supabase } from "@/integrations/supabase/client";
import {
  ensureDemoSeedAction,
  inviteTeacherAction,
  resetTeacherAccessAction,
  toggleTeacherActiveAction,
  verifyExitPinAction,
} from "@/lib/teachers.actions";

// Client-side wrappers around the Server Actions. They keep the call shape the UI already
// used with TanStack Start (`fn({ data })`) and attach the current Supabase session token
// plus the active branch slug so one standard server routes cleanly to each branch's DB.

async function accessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

function activeBranchSlug(): string | undefined {
  return getActiveBranchConfig()?.slug;
}

export async function inviteTeacher(args: {
  data: { email: string; displayName: string; password?: string; redirectOrigin?: string };
}) {
  const slug = activeBranchSlug();
  return inviteTeacherAction(
    await accessToken(),
    slug ? { ...args.data, branchSlug: slug } : args.data,
  );
}

export async function resetTeacherAccess(args: {
  data: { teacherId: string; password?: string; redirectOrigin?: string };
}) {
  const slug = activeBranchSlug();
  return resetTeacherAccessAction(
    await accessToken(),
    slug ? { ...args.data, branchSlug: slug } : args.data,
  );
}

export async function toggleTeacherActive(args: {
  data: { teacherId: string; isActive: boolean };
}) {
  const slug = activeBranchSlug();
  return toggleTeacherActiveAction(
    await accessToken(),
    slug ? { ...args.data, branchSlug: slug } : args.data,
  );
}

export async function verifyExitPin(args: { data: { pin: string } }) {
  const slug = activeBranchSlug();
  return verifyExitPinAction(
    await accessToken(),
    slug ? { ...args.data, branchSlug: slug } : args.data,
  );
}

export async function ensureDemoSeed() {
  return ensureDemoSeedAction();
}

import { supabase } from "@/integrations/supabase/client";
import {
  ensureDemoSeedAction,
  inviteTeacherAction,
  toggleTeacherActiveAction,
  verifyExitPinAction,
} from "@/lib/teachers.actions";

// Client-side wrappers around the Server Actions. They keep the call shape the UI already
// used with TanStack Start (`fn({ data })`) and attach the current Supabase session token.

async function accessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

export async function inviteTeacher(args: {
  data: { email: string; displayName: string; password?: string };
}) {
  return inviteTeacherAction(await accessToken(), args.data);
}

export async function toggleTeacherActive(args: {
  data: { teacherId: string; isActive: boolean };
}) {
  return toggleTeacherActiveAction(await accessToken(), args.data);
}

export async function verifyExitPin(args: { data: { pin: string } }) {
  return verifyExitPinAction(await accessToken(), args.data);
}

export async function ensureDemoSeed() {
  return ensureDemoSeedAction();
}

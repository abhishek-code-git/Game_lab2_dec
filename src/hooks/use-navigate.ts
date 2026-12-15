"use client";

import { useRouter } from "next/navigation";
import { useCallback } from "react";

/**
 * Drop-in for the `useNavigate()` hook the app used with TanStack Router:
 * `await navigate({ to: "/owner", replace: true })`.
 */
export function useNavigate() {
  const router = useRouter();
  return useCallback(
    async ({ to, replace = false }: { to: string; replace?: boolean }): Promise<void> => {
      if (replace) router.replace(to);
      else router.push(to);
    },
    [router],
  );
}

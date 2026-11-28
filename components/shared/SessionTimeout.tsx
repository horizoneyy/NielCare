"use client";

import { useEffect, useCallback, useRef } from "react";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

// 15 minutes in milliseconds
const TIMEOUT_MS = 15 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 30 * 1000;

export function SessionTimeout() {
  const router = useRouter();
  const pathname = usePathname();
  const supabase = createClient();
  const timeoutIdRef = useRef<NodeJS.Timeout | null>(null);
  const lastResetRef = useRef<number>(0);

  const isPublicRoute =
    pathname === "/login" || pathname === "/register" || pathname === "/";

  const handleLogout = useCallback(async () => {
    if (isPublicRoute) return;

    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (session) {
      await supabase.auth.signOut();
      router.push("/login?message=Session expired due to inactivity");
      router.refresh();
    }
  }, [isPublicRoute, router, supabase.auth]);

  const resetTimeout = useCallback(
    (force = false) => {
      if (isPublicRoute) {
        if (timeoutIdRef.current) {
          clearTimeout(timeoutIdRef.current);
          timeoutIdRef.current = null;
        }
        return;
      }

      const now = Date.now();
      if (!force && now - lastResetRef.current < ACTIVITY_THROTTLE_MS) {
        return;
      }
      lastResetRef.current = now;

      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }

      timeoutIdRef.current = setTimeout(() => {
        handleLogout();
      }, TIMEOUT_MS);
    },
    [handleLogout, isPublicRoute]
  );

  useEffect(() => {
    if (isPublicRoute) return;

    resetTimeout(true);

    const events = ["mousedown", "keydown", "touchstart", "scroll", "mousemove"];
    const handleActivity = () => resetTimeout(false);

    events.forEach((event) => {
      window.addEventListener(event, handleActivity, { passive: true });
    });

    return () => {
      if (timeoutIdRef.current) {
        clearTimeout(timeoutIdRef.current);
      }
      events.forEach((event) => {
        window.removeEventListener(event, handleActivity);
      });
    };
  }, [isPublicRoute, resetTimeout]);

  return null;
}

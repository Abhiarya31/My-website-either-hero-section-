"use client";

import { useEffect } from "react";
import { createClient } from "@/utils/supabase/client";

export default function ClientEnhancements() {
  useEffect(() => {
    let active = true;

    void Promise.all([
      import("../src/app.js"),
      import("../src/auth.js"),
    ])
      .then(([site, auth]) => {
        if (!active) return;
        site.initializeSiteInteractions();
        auth.initializeAuth(createClient());
      })
      .catch((error: unknown) => {
        const status = document.querySelector<HTMLElement>("#auth-config-status");
        const detail = error instanceof Error ? error.message : String(error);
        if (status) {
          status.textContent = `Could not initialize the website: ${detail}`;
        } else {
          console.error("Could not initialize the website.", error);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  return null;
}

"use client";

import { useEffect } from "react";

/**
 * Registers the offline-shell service worker (public/sw.js) once, globally. Silently no-ops
 * if the browser doesn't support service workers rather than throwing — this is a progressive
 * enhancement (installability + an offline fallback page), never something the app depends on.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        // Best-effort: a failed registration just means no offline fallback / install
        // prompt, never a broken app.
      });
    }
  }, []);

  return null;
}

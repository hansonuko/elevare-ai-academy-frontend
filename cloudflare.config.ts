import { bindings, defineConfig, defineWorker } from "cf/config";
import { createWorkersCacheConfig } from "@vinext/cloudflare/cache/config";

const cache = await createWorkersCacheConfig();

export default defineConfig({
  worker: defineWorker({
    ...cache,
    name: "elevare-ai-academy-frontend",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-21",
    domains: ["elevareaiacademy.online", "dashsff.elevareaiacademy.online"],
    // Attaching a Custom Domain silently flips the workers.dev default to disabled on
    // deploy (found live, 2026-12-23 — see docs/08-session-handoff.md) — the main app's
    // existing public URL still runs on workers.dev, so keep it explicitly enabled.
    workersDev: true,
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ...cache.env,
      ASSETS: bindings.assets(),
    },
  }),
});

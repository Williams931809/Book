import { defineConfig, defineWorker, bindings } from "cf/config";
export default defineConfig({
  accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  worker: defineWorker({
    name: "this-time-live-differently",
    compatibilityDate: "2026-12-25",
    entrypoint: ".cloudflare/worker.mjs",
    env: {
      DB: bindings.d1({ id: process.env.D1_DATABASE_ID, name: "this-time-live-differently" }),
      BOOKS: bindings.r2({ name: "this-time-live-differently-private" }),
      PAYMENT_MODE: bindings.text(process.env.PAYMENT_MODE === "live" ? "live" : "test"),
      SITE_ORIGIN: bindings.text(process.env.SITE_ORIGIN || "https://this-time-live-differently.thankgododiawa6.workers.dev")
    }
  })
});

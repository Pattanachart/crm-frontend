// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    "@nuxt/image",
    "@pinia/nuxt",
    "@nuxtjs/tailwindcss",
    "@nuxtjs/color-mode",
  ],

  compatibilityDate: "2025-07-15",
  devtools: { enabled: process.env.NODE_ENV === "development" },

  // ── Vite Configuration ──────────────────────────────────────
  vite: {
    build: {
      chunkSizeWarningLimit: 1200,
    },
    optimizeDeps: {
      include: ["vue", "pinia"],
    },
  },

  colorMode: {
    classSuffix: "",
    preference: "light",
    fallback: "light",
    storageKey: "crm-color-mode",
  },

  components: [
    {
      path: "~/components/ui",
      extensions: [".vue"],
      pathPrefix: false,
    },
    {
      path: "~/components/common",
      extensions: [".vue"],
      pathPrefix: false,
    },
    {
      path: "~/components/layout",
      extensions: [".vue"],
      pathPrefix: false,
    },
    {
      path: "~/features",
      pattern: "**/components/*.vue",
      pathPrefix: false,
    },
  ],

  imports: {
    dirs: [
      "features/*/store",
      "features/*/composables",
      "shared/utils",
      "shared/constants",
      "shared/errors",
    ],
  },

  // ── Runtime Config ─────────────────────────────────────────
  runtimeConfig: {
    public: {
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "/api",
      apiTimeout: Number(process.env.NUXT_PUBLIC_API_TIMEOUT) || 10000,

      appName: process.env.NUXT_PUBLIC_APP_NAME,
      appEnv: process.env.NUXT_PUBLIC_APP_ENV,
      appVersion: process.env.NUXT_PUBLIC_APP_VERSION,

      defaultPageSize: Number(process.env.NUXT_PUBLIC_DEFAULT_PAGE_SIZE) || 20,

      enableAnalytics: process.env.NUXT_PUBLIC_ENABLE_ANALYTICS === "true",

      enableDebug: process.env.NUXT_PUBLIC_ENABLE_DEBUG === "true",
    },
  },

  // ── Enterprise Config ────────────────────────────────────────
  nitro: {
    compressPublicAssets: true,
    // 🔥 Dev Proxy: Forward /api → Go backend (makes cookies same-origin in dev)
    // Without this, document.cookie on localhost:3000 cannot read csrf_token
    // set by localhost:8080 (cross-origin cookie isolation by browser)
    devProxy: {
      "/api": {
        target: "http://localhost:8080/api",
        changeOrigin: true,
        prependPath: true,
      },
    },
  },

  // ── Route Rules (Security Headers) ─────────────────────────
  routeRules: {
    "/**": {
      headers: {
        "X-Frame-Options": "SAMEORIGIN",
        "X-Content-Type-Options": "nosniff",
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Content-Security-Policy": process.env.NODE_ENV === "development"
          ? "default-src 'self'; img-src 'self' data:; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; connect-src 'self' ws:; font-src 'self' https://fonts.gstatic.com data:;"
          : "default-src 'self'; img-src 'self' data:; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; connect-src 'self'; font-src 'self' https://fonts.gstatic.com data:;",
      },
    },
  },

  experimental: {
    typedPages: true,
  },

  // ── App Head ───────────────────────────────────────────────
  app: {
    head: {
      title: "SolutionCRM",
      titleTemplate: "%s — SolutionCRM",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        {
          name: "description",
          content: "Enterprise CRM for Asset Management Company",
        },
      ],
      link: [],
    },
  },

  // ── CSS ────────────────────────────────────────────────────
  css: ["~/assets/css/main.css", "~/assets/css/fonts.css"],

  // ── TypeScript ─────────────────────────────────────────────
  typescript: {
    strict: true,
    shim: false,
  },
});

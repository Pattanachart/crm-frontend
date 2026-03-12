// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: ["@pinia/nuxt", "@nuxtjs/tailwindcss", "@nuxtjs/color-mode"],
  compatibilityDate: "2025-07-15",
  devtools: { enabled: true },

  colorMode: {
    classSuffix: "",
    preference: "light",
    fallback: "light",
  },

  components: [
    {
      path: "~/components/ui",
      extensions: [".vue"],
      pathPrefix: false,
    },
    {
      path: "~/features",
      extensions: [".vue"],
      pathPrefix: false,
    },
    "~/components",
  ],

  imports: {
    dirs: [
      "features/*/composables",
      "features/*/store",
      "shared/utils",
      "shared/constants", // AUTH_TOKEN_KEY etc.
      "stores",           // authStore, and future global stores
    ],
  },

  // ── Runtime Config ─────────────────────────────────────────
  runtimeConfig: {
    public: {
      apiUrl: process.env.NUXT_PUBLIC_API_URL || "http://localhost:8080/api/v1",
      apiBase: process.env.NUXT_PUBLIC_API_BASE || "http://localhost:8080/api",
    },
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
      link: [
        { rel: "preconnect", href: "https://fonts.googleapis.com" },
        {
          rel: "preconnect",
          href: "https://fonts.gstatic.com",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap",
        },
      ],
    },
  },

  // ── CSS ────────────────────────────────────────────────────
  css: ["~/assets/css/main.css"],

  // ── TypeScript ─────────────────────────────────────────────
  typescript: {
    strict: true,
  },
});

<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <Toaster />
  </div>
</template>

<style>
/* ── Google Fonts — must be FIRST ────────────────────── */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');

/* ── Global Reset & Base ─────────────────────────────── */
*,
*::before,
*::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html {
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  @apply bg-white text-slate-900 dark:bg-slate-950 dark:text-slate-100;
  overflow-x: hidden;
  line-height: 1.5;
}

/* ── Scrollbar Global ────────────────────────────────── */
::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.25);
  border-radius: 3px;
}

::-webkit-scrollbar-thumb:hover {
  background: rgba(99, 102, 241, 0.4);
}

/* ── Selection ───────────────────────────────────────── */
::selection {
  background: rgba(99, 102, 241, 0.35);
  color: #fff;
}

/* ── Focus ───────────────────────────────────────────── */
:focus-visible {
  outline: 2px solid rgba(99, 102, 241, 0.7);
  outline-offset: 2px;
  border-radius: 4px;
}

/* ── Input / Select global ───────────────────────────── */
input,
select,
textarea,
button {
  font-family: inherit;
}

/* ── Link defaults ───────────────────────────────────── */
a {
  color: inherit;
  text-decoration: none;
}

/* ── SVG Icon Utilities (Global) ─────────────────────── */
.w-3 {
  width: 12px;
}

.h-3 {
  height: 12px;
}

.w-4 {
  width: 16px;
}

.h-4 {
  height: 16px;
}

.w-5 {
  width: 20px;
}

.h-5 {
  height: 20px;
}

.w-6 {
  width: 24px;
}

.h-6 {
  height: 24px;
}

.w-12 {
  width: 48px;
}

.h-12 {
  height: 48px;
}

.refresh-icon {
  width: 14px;
  height: 14px;
  stroke-width: 2;
}

.refresh-icon.spinning,
.spinning {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.inline-icon {
  width: 12px;
  height: 12px;
  display: inline;
  vertical-align: middle;
}

.empty-icon-svg {
  width: 36px;
  height: 36px;
  color: rgba(255, 255, 255, 0.2);
  stroke-width: 1.5;
}

.search-icon-svg {
  width: 16px;
  height: 16px;
  color: rgba(255, 255, 255, 0.35);
  flex-shrink: 0;
  stroke-width: 2;
}
</style>

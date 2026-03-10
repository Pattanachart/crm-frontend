<template>
  <div class="crm-layout">
    <!-- ── Sidebar ─────────────────────────────────────────── -->
    <aside class="crm-sidebar" :class="{ collapsed: sidebarCollapsed }">
      <!-- Logo -->
      <div class="sidebar-logo">
        <div class="logo-icon">
          <svg viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect width="32" height="32" rx="8" fill="url(#gradient)" />
            <path d="M8 12h16M8 16h10M8 20h12" stroke="white" stroke-width="2" stroke-linecap="round" />
            <defs>
              <linearGradient id="gradient" x1="0" y1="0" x2="32" y2="32" gradientUnits="userSpaceOnUse">
                <stop stop-color="#6366f1" />
                <stop offset="1" stop-color="#8b5cf6" />
              </linearGradient>
            </defs>
          </svg>
        </div>
        <span v-if="!sidebarCollapsed" class="logo-text">SolutionCRM</span>
      </div>

      <!-- Nav Items -->
      <nav class="sidebar-nav">
        <NuxtLink v-for="item in navItems" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item--active"
          :exact="item.to === '/'">
          <component :is="CRMIcons[item.iconKey]" class="nav-icon-svg" aria-hidden="true" />
          <span v-if="!sidebarCollapsed" class="nav-label">{{ item.label }}</span>
          <!-- Tooltip เมื่อ collapsed -->
          <span v-if="sidebarCollapsed" class="nav-tooltip">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <!-- Sidebar Footer -->
      <div class="sidebar-footer">
        <button class="collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed" title="Toggle sidebar">
          <component :is="sidebarCollapsed ? CRMIcons.NextPage : CRMIcons.PrevPage" class="w-4 h-4"
            aria-hidden="true" />
        </button>
      </div>
    </aside>

    <!-- ── Main Area ──────────────────────────────────────── -->
    <div class="crm-main">
      <!-- Header -->
      <header class="crm-header">
        <div class="header-left">
          <h2 class="page-title">{{ currentPageTitle }}</h2>
          <div class="breadcrumb" v-if="breadcrumbs.length > 1">
            <span v-for="(crumb, i) in breadcrumbs" :key="crumb">
              <span v-if="i > 0" class="breadcrumb-sep">/</span>
              {{ crumb }}
            </span>
          </div>
        </div>
        <div class="header-right">
          <!-- Search -->
          <div class="header-search">
            <CRMIcons.Search class="search-icon-svg" aria-hidden="true" />
            <input type="text" placeholder="Search clients..." class="search-input" />
          </div>

          <!-- Notifications -->
          <button class="icon-btn" title="Notifications">
            <CRMIcons.Bell class="w-4 h-4" aria-hidden="true" />
            <span class="badge-dot" v-if="notificationCount > 0">{{ notificationCount }}</span>
          </button>

          <!-- Theme Toggle -->
          <ClientOnly>
            <Button variant="outline" size="icon" class="theme-toggle"
              @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'">
              <CRMIcons.Sun v-if="colorMode.value === 'dark'" class="w-4 h-4" aria-hidden="true" />
              <CRMIcons.Moon v-else class="w-4 h-4" aria-hidden="true" />
            </Button>
            <template #fallback>
              <Button variant="outline" size="icon" class="theme-toggle">
                <CRMIcons.Spinner class="w-4 h-4 animate-spin" aria-hidden="true" />
              </Button>
            </template>
          </ClientOnly>

          <!-- User Avatar -->
          <div class="user-avatar" title="Admin User">
            <span>AU</span>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="crm-content">
        <slot />
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { NAV_ITEMS } from '~/constants'
import { CRMIcons } from '~/components/icons/crm-icons'

const router = useRouter()
const route = useRoute()
const colorMode = useColorMode()

const sidebarCollapsed = ref(false)
const notificationCount = ref(7)

const navItems = NAV_ITEMS

const currentPageTitle = computed(() => {
  const matched = navItems.find(n => {
    if (n.to === '/') return route.path === '/'
    return route.path.startsWith(n.to)
  })
  return matched?.label ?? 'CRM'
})

const breadcrumbs = computed(() => {
  const parts = route.path.split('/').filter(Boolean)
  if (parts.length === 0) return ['Dashboard']
  return parts.map(p => p.charAt(0).toUpperCase() + p.slice(1))
})
</script>

<style scoped>
/* ── Layout Shell ──────────────────────────────────────────── */
.crm-layout {
  display: flex;
  height: 100vh;
  @apply bg-slate-50 dark:bg-slate-950;
  font-family: 'Inter', -apple-system, sans-serif;
  overflow: hidden;
}

/* ── Sidebar ───────────────────────────────────────────────── */
.crm-sidebar {
  width: 240px;
  min-width: 240px;
  @apply bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease, min-width 0.3s ease;
  overflow: hidden;
  z-index: 50;
}

.crm-sidebar.collapsed {
  width: 68px;
  min-width: 68px;
}

/* Logo */
.sidebar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 24px 16px 20px;
  @apply border-b border-slate-200 dark:border-slate-800;
}

.logo-icon {
  width: 36px;
  height: 36px;
  flex-shrink: 0;
}

.logo-icon svg {
  width: 36px;
  height: 36px;
}

.logo-text {
  font-size: 16px;
  font-weight: 700;
  white-space: nowrap;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

/* Nav */
.sidebar-nav {
  flex: 1;
  padding: 16px 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 10px;
  @apply text-slate-600 dark:text-slate-400 border border-transparent;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s ease;
  position: relative;
  white-space: nowrap;
  overflow: hidden;
}

.nav-item:hover {
  @apply bg-slate-50 text-slate-900 dark:bg-slate-800/50 dark:text-slate-200;
}

.nav-item--active {
  @apply bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/30 dark:text-indigo-300 dark:border-indigo-500/30;
}

.nav-icon-svg {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
  stroke-width: 1.75;
}

.nav-label {
  flex: 1;
}

/* Collapsed tooltip */
.nav-tooltip {
  display: none;
  position: absolute;
  left: calc(100% + 12px);
  top: 50%;
  transform: translateY(-50%);
  padding: 6px 12px;
  border-radius: 6px;
  font-size: 12px;
  white-space: nowrap;
  @apply bg-slate-800 text-slate-100 border border-slate-700 shadow-lg dark:bg-slate-800 dark:text-slate-100 dark:border-slate-700;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.4);
  z-index: 100;
  pointer-events: none;
}

.crm-sidebar.collapsed .nav-item:hover .nav-tooltip {
  display: block;
}

/* Sidebar Footer */
.sidebar-footer {
  padding: 16px 8px;
  @apply border-t border-slate-200 dark:border-slate-800;
  display: flex;
  justify-content: flex-end;
}

.collapse-btn {
  @apply bg-slate-100 text-slate-500 border border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700;
  width: 32px;
  height: 32px;
  border-radius: 8px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 14px;
  transition: all 0.2s;
}

.collapse-btn:hover {
  @apply bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200;
}

/* ── Main ──────────────────────────────────────────────────── */
.crm-main {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  @apply bg-slate-50 dark:bg-slate-950;
}

/* ── Header ────────────────────────────────────────────────── */
.crm-header {
  height: 64px;
  min-height: 64px;
  @apply bg-white/80 dark:bg-slate-900/80 border-b border-slate-200 dark:border-slate-800;
  backdrop-filter: blur(12px);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  gap: 16px;
  z-index: 40;
}

.header-left {
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  @apply text-slate-900 dark:text-slate-100;
  margin: 0;
  line-height: 1.2;
}

.breadcrumb {
  font-size: 12px;
  @apply text-slate-500 dark:text-slate-400;
  margin-top: 2px;
}

.breadcrumb-sep {
  margin: 0 4px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

/* Search */
.header-search {
  display: flex;
  align-items: center;
  gap: 8px;
  @apply bg-slate-100 border border-slate-200 dark:bg-slate-800/50 dark:border-slate-700/50;
  border-radius: 10px;
  padding: 8px 14px;
  width: 240px;
  transition: all 0.2s;
}

.header-search:focus-within {
  @apply border-indigo-400 bg-white ring-2 ring-indigo-50 dark:border-indigo-500/50 dark:bg-slate-800 dark:ring-indigo-900/20;
}

.search-icon-svg {
  width: 16px;
  height: 16px;
  @apply text-slate-400 dark:text-slate-500;
  flex-shrink: 0;
  stroke-width: 2;
}

.search-input {
  background: transparent;
  border: none;
  outline: none;
  @apply text-slate-900 dark:text-slate-100;
  font-size: 13px;
  width: 100%;
}

.search-input::placeholder {
  @apply text-slate-400 dark:text-slate-500;
}

/* Icon Buttons */
.icon-btn {
  @apply bg-slate-100 border border-slate-200 text-slate-500 hover:bg-slate-200 dark:bg-slate-800/50 dark:border-slate-700/50 dark:text-slate-400 dark:hover:bg-slate-800;
  width: 38px;
  height: 38px;
  border-radius: 10px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  position: relative;
  transition: all 0.2s;
}

.badge-dot {
  position: absolute;
  top: -4px;
  right: -4px;
  @apply bg-red-500 text-white border-2 border-white dark:border-slate-900;
  font-size: 9px;
  font-weight: 700;
  min-width: 16px;
  height: 16px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0 3px;
}

/* User Avatar */
.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

/* ── Content ────────────────────────────────────────────────── */
.crm-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  scrollbar-width: thin;
  scrollbar-color: rgba(99, 102, 241, 0.3) transparent;
}

.crm-content::-webkit-scrollbar {
  width: 6px;
}

.crm-content::-webkit-scrollbar-track {
  background: transparent;
}

.crm-content::-webkit-scrollbar-thumb {
  background: rgba(99, 102, 241, 0.3);
  border-radius: 3px;
}
</style>

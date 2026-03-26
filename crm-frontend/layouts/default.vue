<template>
  <div class="crm-layout">
    <!-- ── Mobile Overlay Backdrop ──────────────────────────── -->
    <Transition name="fade">
      <div v-if="mobileMenuOpen" class="mobile-backdrop" @click="mobileMenuOpen = false" aria-hidden="true" />
    </Transition>

    <!-- ── Sidebar ─────────────────────────────────────────── -->
    <aside class="crm-sidebar" :class="{
      collapsed: sidebarCollapsed,
      'mobile-open': mobileMenuOpen
    }">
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
        <!-- Mobile Close Button -->
        <button class="mobile-close-btn" @click="mobileMenuOpen = false" aria-label="Close menu">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
            stroke-linecap="round">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Nav Items -->
      <nav class="sidebar-nav">
        <NuxtLink v-for="item in navItems" :key="item.to" :to="item.to" class="nav-item" active-class="nav-item--active"
          :exact="item.to === '/'" @click="mobileMenuOpen = false">
          <Icon :name="item.iconKey" class="nav-icon-svg" aria-hidden="true" />
          <span v-if="!sidebarCollapsed" class="nav-label">{{ item.label }}</span>
          <!-- Tooltip เมื่อ collapsed -->
          <span v-if="sidebarCollapsed" class="nav-tooltip">{{ item.label }}</span>
        </NuxtLink>
      </nav>

      <!-- Sidebar Footer -->
      <div class="sidebar-footer">
        <button class="collapse-btn" @click="sidebarCollapsed = !sidebarCollapsed" title="Toggle sidebar">
          <Icon :name="sidebarCollapsed ? 'NextPage' : 'PrevPage'" class="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </aside>

    <!-- ── Main Area ──────────────────────────────────────── -->
    <div class="crm-main">
      <!-- Header -->
      <header class="crm-header">
        <div class="header-left">
          <!-- Hamburger Button (Mobile only) -->
          <button class="hamburger-btn" @click="mobileMenuOpen = true" aria-label="Open menu">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
              stroke-linecap="round">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          </button>
          <h2 class="page-title">{{ currentPageTitle }}</h2>
          <div class="breadcrumb" v-if="breadcrumbs.length > 1">
            <span v-for="(crumb, i) in breadcrumbs" :key="crumb">
              <span v-if="i > 0" class="breadcrumb-sep">/</span>
              {{ crumb }}
            </span>
          </div>
        </div>
        <div class="header-right">
          <!-- Search (hidden on small mobile) -->
          <div class="header-search">
            <Icon name="Search" class="search-icon-svg" aria-hidden="true" />
            <input type="text" placeholder="Search clients..." class="search-input" />
          </div>

          <!-- Notifications -->
          <button class="icon-btn" title="Notifications">
            <Icon name="Bell" class="w-4 h-4" aria-hidden="true" />
            <span class="badge-dot" v-if="notificationCount > 0">{{ notificationCount }}</span>
          </button>

          <!-- Theme Toggle -->
          <ClientOnly>
            <Button variant="outline" size="icon" class="theme-toggle"
              @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'">
              <Icon name="Sun" v-if="colorMode.value === 'dark'" class="w-4 h-4" aria-hidden="true" />
              <Icon name="Moon" v-else class="w-4 h-4" aria-hidden="true" />
            </Button>
            <template #fallback>
              <Button variant="outline" size="icon" class="theme-toggle">
                <Icon name="Spinner" class="w-4 h-4 animate-spin" aria-hidden="true" />
              </Button>
            </template>
          </ClientOnly>

          <!-- User Avatar Dropdown -->
          <div class="user-menu-wrapper" ref="userMenuRef">
            <button class="user-avatar" @click="userMenuOpen = !userMenuOpen" :aria-expanded="userMenuOpen" title="User Menu">
              <span v-if="user">{{ avatarInitials }}</span>
              <span v-else>AU</span>
            </button>
            
            <Transition name="dropdown-fade">
              <div v-if="userMenuOpen" class="user-dropdown-menu">
                <div class="dropdown-header">
                  <p class="user-name">{{ user?.name || 'Admin User' }}</p>
                  <p class="user-email">{{ user?.email || 'admin@wealth360.com' }}</p>
                </div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-items">
                  <button class="dropdown-item">
                    <Icon name="User" class="w-4 h-4" aria-hidden="true" />
                    My Profile
                  </button>
                  <button class="dropdown-item">
                    <Icon name="Settings" class="w-4 h-4" aria-hidden="true" />
                    Preferences
                  </button>
                </div>
                <div class="dropdown-divider"></div>
                <div class="dropdown-items">
                  <button class="dropdown-item text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10" @click="handleLogout">
                    <Icon name="Logout" class="w-4 h-4" aria-hidden="true" />
                    Sign out
                  </button>
                </div>
              </div>
            </Transition>
          </div>
        </div>
      </header>

      <!-- Page Content -->
      <main class="crm-content">
        <GlobalLoadingBar ref="loadingBar" />
        <Suspense>
          <template #default>
            <slot />
          </template>

          <template #fallback>
            <component :is="routeSkeletonComponent" />
          </template>
        </Suspense>
      </main>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onClickOutside } from '@vueuse/core'
import { NAV_ITEMS } from '@/shared/constants'


const router = useRouter()
const route = useRoute()
const colorMode = useColorMode()

const sidebarCollapsed = ref(false)
const mobileMenuOpen = ref(false)
const userMenuOpen = ref(false)
const notificationCount = ref(7)
const loadingBar = ref()
const userMenuRef = ref<HTMLElement | null>(null)

const { user, avatarInitials, logout } = useAuth()

onClickOutside(userMenuRef, () => {
  if (userMenuOpen.value) {
    userMenuOpen.value = false
  }
})

const navItems = NAV_ITEMS

// Handle logout click
async function handleLogout() {
  userMenuOpen.value = false
  await logout()
}

// Close mobile menu on route change
watch(() => route.path, () => {
  mobileMenuOpen.value = false
})

// Close mobile menu on escape key
onMounted(() => {
  const { $loadingBar } = useNuxtApp()
  $loadingBar.value = loadingBar.value

  const onKeydown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') mobileMenuOpen.value = false
  }
  window.addEventListener('keydown', onKeydown)
  onUnmounted(() => window.removeEventListener('keydown', onKeydown))
})

// Meta-based skeleton detection
const routeSkeletonComponent = computed(() => {
  const skeletonType = route.meta.skeleton
  return skeletonType ? `${skeletonType}` : 'RouteSkeleton'
})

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

/* ── Mobile Backdrop ───────────────────────────────────────── */
.mobile-backdrop {
  display: none;
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 49;
  backdrop-filter: blur(2px);
  pointer-events: none; /* ✅ ป้องกัน block click events */
}

.mobile-backdrop[style*="display: block"] {
  pointer-events: auto; /* ✅ เปิด click เมื่อแสดงจริง */
}

@media (max-width: 768px) {
  .mobile-backdrop {
    display: block;
  }
}

/* ── Sidebar ───────────────────────────────────────────────── */
.crm-sidebar {
  width: 240px;
  min-width: 240px;
  @apply bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease, min-width 0.3s ease, transform 0.3s ease;
  overflow: hidden;
  z-index: 50;
}

.crm-sidebar.collapsed {
  width: 68px;
  min-width: 68px;
}

/* Mobile: Sidebar hidden by default, slides in as overlay */
@media (max-width: 768px) {
  .crm-sidebar {
    position: fixed;
    top: 0;
    left: 0;
    height: 100vh;
    width: 280px !important;
    min-width: 280px !important;
    transform: translateX(-100%);
    box-shadow: 4px 0 24px rgba(0, 0, 0, 0.15);
  }

  .crm-sidebar.mobile-open {
    transform: translateX(0);
  }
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
  flex: 1;
}

/* Mobile close button (visible inside sidebar on mobile) */
.mobile-close-btn {
  display: none;
  width: 32px;
  height: 32px;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  @apply bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400;
  transition: all 0.2s;
}

.mobile-close-btn:hover {
  @apply bg-slate-200 dark:bg-slate-700;
}

@media (max-width: 768px) {
  .mobile-close-btn {
    display: flex;
  }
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

/* Hide collapse button on mobile */
@media (max-width: 768px) {
  .sidebar-footer {
    display: none;
  }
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
  min-width: 0;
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

@media (max-width: 768px) {
  .crm-header {
    padding: 0 16px;
    gap: 8px;
  }
}

/* Hamburger Button (desktop: hidden, mobile: visible) */
.hamburger-btn {
  display: none;
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 10px;
  cursor: pointer;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  transition: all 0.2s;
  @apply bg-slate-100 text-slate-600 dark:bg-slate-800/50 dark:text-slate-300;
}

.hamburger-btn:hover {
  @apply bg-slate-200 dark:bg-slate-700;
}

@media (max-width: 768px) {
  .hamburger-btn {
    display: flex;
  }
}

.header-left {
  display: flex;
  flex-direction: row;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

/* Stack title and breadcrumb vertically inside header-left */
.header-left> :not(.hamburger-btn) {
  display: flex;
  flex-direction: column;
}

.header-left .page-title-group {
  display: flex;
  flex-direction: column;
}

.page-title {
  font-size: 18px;
  font-weight: 700;
  @apply text-slate-900 dark:text-slate-100;
  margin: 0;
  line-height: 1.2;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 480px) {
  .page-title {
    font-size: 15px;
  }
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
  flex-shrink: 0;
}

@media (max-width: 480px) {
  .header-right {
    gap: 6px;
  }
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

/* Hide search on small screens */
@media (max-width: 640px) {
  .header-search {
    display: none;
  }
}

@media (max-width: 1024px) {
  .header-search {
    width: 180px;
  }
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
  flex-shrink: 0;
}

@media (max-width: 480px) {
  .icon-btn {
    width: 34px;
    height: 34px;
  }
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

/* Theme toggle */
.theme-toggle {
  flex-shrink: 0;
}

/* User Avatar Dropdown */
.user-menu-wrapper {
  position: relative;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #6366f1, #8b5cf6);
  color: white;
  font-size: 13px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: transform 0.2s, box-shadow 0.2s;
  box-shadow: 0 2px 4px rgba(99, 102, 241, 0.2);
}

.user-avatar:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(99, 102, 241, 0.3);
}

.user-dropdown-menu {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  width: 240px;
  background: white;
  border-radius: 12px;
  border: 1px solid rgba(0, 0, 0, 0.08);
  box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.1), 0 4px 10px -2px rgba(0, 0, 0, 0.05);
  z-index: 100;
  overflow: hidden;
  transform-origin: top right;
}

@media (prefers-color-scheme: dark) {
  :root[class~="dark"] .user-dropdown-menu {
    background: #0f172a;
    border-color: rgba(255, 255, 255, 0.1);
    box-shadow: 0 10px 30px -5px rgba(0, 0, 0, 0.4);
  }
}

.dropdown-header {
  padding: 16px;
}

.user-name {
  font-size: 14px;
  font-weight: 600;
  margin: 0 0 2px;
  @apply text-slate-900 dark:text-slate-100;
}

.user-email {
  font-size: 12px;
  margin: 0;
  @apply text-slate-500 dark:text-slate-400;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dropdown-divider {
  height: 1px;
  @apply bg-slate-100 dark:bg-slate-800;
}

.dropdown-items {
  padding: 8px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.dropdown-item {
  width: 100%;
  text-align: left;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: none;
  background: transparent;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background 0.15s, color 0.15s;
  @apply text-slate-700 dark:text-slate-300;
}

.dropdown-item:hover {
  @apply bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-slate-100;
}

.dropdown-item svg {
  opacity: 0.7;
}

.dropdown-item:hover svg {
  opacity: 1;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: opacity 0.2s cubic-bezier(0.16, 1, 0.3, 1), transform 0.2s cubic-bezier(0.16, 1, 0.3, 1);
}

.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}

@media (max-width: 480px) {
  .user-avatar {
    width: 32px;
    height: 32px;
    font-size: 12px;
  }
}

/* ── Content ────────────────────────────────────────────────── */
.crm-content {
  flex: 1;
  overflow-y: auto;
  padding: 24px;
  scrollbar-width: thin;
  scrollbar-color: rgba(99, 102, 241, 0.3) transparent;
}

@media (max-width: 768px) {
  .crm-content {
    padding: 16px;
  }
}

@media (max-width: 480px) {
  .crm-content {
    padding: 12px;
  }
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

/* ── Transitions ────────────────────────────────────────────── */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>

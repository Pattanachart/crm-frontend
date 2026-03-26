<template>
  <div class="login-page">
    <!-- ── Left Brand Panel ──────────────────────────────── -->
    <BrandPanel />

    <!-- ── Right Login Panel ─────────────────────────────── -->
    <div class="login-panel">
      <!-- Theme Toggle -->
      <div class="login-topbar">
        <ClientOnly>
          <button
            class="theme-toggle-btn"
            @click="colorMode.preference = colorMode.value === 'dark' ? 'light' : 'dark'"
            :title="colorMode.value === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'"
            aria-label="Toggle theme"
          >
            <!-- Sun icon (shown in dark mode) -->
            <Icon v-if="colorMode.value === 'dark'" name="Sun" size="sm" />
            <!-- Moon icon (shown in light mode) -->
            <Icon v-else name="Moon" size="sm" />
          </button>
        </ClientOnly>
      </div>

      <!-- Login Form Container -->
      <div class="login-form-container">
        <!-- Welcome Back -->
        <div class="login-header">
          <!-- Mobile Logo (hidden on desktop) -->
          <div class="mobile-logo">
            <LogoMark class="w-full h-full text-indigo-500 dark:text-indigo-400" />
          </div>
          <h2 class="login-title">Welcome back</h2>
          <p class="login-subtitle">Sign in to your SolutionCRM account</p>
        </div>

        <!-- Form -->
        <form @submit.prevent="handleLogin" class="login-form" id="login-form">

          <!-- ── Error Alert (UI Kit) ──────────────────────────────── -->
          <Transition name="shake">
            <Alert
              v-if="loginError"
              severity="error"
              dismissible
              @dismiss="loginError = null"
            >
              <AlertDescription>{{ loginError }}</AlertDescription>
            </Alert>
          </Transition>

          <!-- ── Email Field (UI Kit) ──────────────────────────────── -->
          <Input
            id="login-email"
            v-model="email"
            label="Email address"
            type="email"
            prefix-icon="Email"
            placeholder="name@company.com"
            autocomplete="email"
            :error="emailError"
            required
          />

          <!-- ── Password Field (UI Kit) ───────────────────────────── -->
          <div class="form-group">
            <!-- Label row: Password label (จาก Input) + Forgot link -->
            <div class="label-row" style="margin-bottom: 6px;">
              <span class="form-label">Password</span>
              <a href="#" class="forgot-link" tabindex="-1">Forgot password?</a>
            </div>
            <Input
              id="login-password"
              v-model="password"
              type="password"
              prefix-icon="Lock"
              placeholder="Enter your password"
              autocomplete="current-password"
              :error="passwordError"
              required
            />
          </div>

          <!-- ── Remember Me ───────────────────────────────────────── -->
          <div class="remember-row">
            <label class="remember-label" for="remember-me">
              <input id="remember-me" type="checkbox" v-model="rememberMe" class="remember-checkbox" />
              <span class="remember-text">Remember me</span>
            </label>
          </div>

          <!-- ── Submit Button (UI Kit) ────────────────────────────── -->
          <Button
            type="submit"
            size="lg"
            class="w-full"
            :loading="isLoading"
            id="login-submit-btn"
          >
            Sign in
          </Button>

        </form>

        <!-- Footer -->
        <div class="login-footer">
          <p class="footer-text">
            Protected by enterprise-grade encryption
          </p>
          <div class="footer-badges">
            <span class="security-badge">
              <Icon name="ShieldCheck" size="xs" />
              SSL Secured
            </span>
            <span class="security-badge">
              <Icon name="Lock" size="xs" />
              PDPA Compliant
            </span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'auth',
})

useHead({
  title: 'Sign In',
  meta: [
    { name: 'description', content: 'Sign in to SolutionCRM — Enterprise Wealth Management Platform' },
  ],
})

import { useLoginForm } from '~/composables/useLoginForm'

const colorMode = useColorMode()
const { login, isAuthenticated } = useAuth()
const {
  email,
  password,
  rememberMe,
  emailError,
  passwordError,
  validate
} = useLoginForm()

// ── Form State ──────────────────────────────────────
const isLoading = ref(false)
const loginError = ref<string | null>(null)

// ── Login Handler ───────────────────────────────────
async function handleLogin() {
  loginError.value = null
  if (!validate()) return

  isLoading.value = true

  try {
    await login({ email: email.value, password: password.value })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Login failed. Please try again.'
    loginError.value = message
  } finally {
    isLoading.value = false
  }
}

// Redirect if already authenticated
onMounted(() => {
  if (isAuthenticated.value) {
    navigateTo('/')
  }
})
</script>

<style scoped>
/* ── Page Layout ─────────────────────────────────────── */
.login-page {
  display: flex;
  min-height: 100vh;
}

/* ── Login Panel (Right) ─────────────────────────────── */
.login-panel {
  width: 520px;
  min-width: 420px;
  display: flex;
  flex-direction: column;
  @apply bg-white dark:bg-slate-950;
  position: relative;
}

@media (max-width: 1024px) {
  .login-panel {
    width: 100%;
    min-width: unset;
  }
}

.login-topbar {
  display: flex;
  justify-content: flex-end;
  padding: 20px 28px;
}

.theme-toggle-btn {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  @apply bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400;
}

.theme-toggle-btn:hover {
  @apply bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200;
}

/* Login Form Container */
.login-form-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  padding: 0 60px 60px;
  max-width: 440px;
  margin: 0 auto;
  width: 100%;
}

@media (max-width: 640px) {
  .login-form-container {
    padding: 0 24px 40px;
  }
}

/* Mobile Logo */
.mobile-logo {
  display: none;
  width: 44px;
  height: 44px;
  margin-bottom: 24px;
}

.mobile-logo svg {
  width: 100%;
  height: 100%;
}

@media (max-width: 1024px) {
  .mobile-logo {
    display: block;
  }
}

.login-header {
  margin-bottom: 36px;
}

.login-title {
  font-size: 28px;
  font-weight: 800;
  letter-spacing: -0.5px;
  margin: 0 0 8px;
  @apply text-slate-900 dark:text-white;
}

.login-subtitle {
  font-size: 15px;
  margin: 0;
  @apply text-slate-500 dark:text-slate-400;
}

/* Form */
.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

/* Form Group (Password row override) */
.form-group {
  display: flex;
  flex-direction: column;
  gap: 0;
}

/* Label row: label + forgot-link side by side */
.label-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-label {
  font-size: 13px;
  font-weight: 600;
  @apply text-slate-700 dark:text-slate-300;
}

.forgot-link {
  font-size: 12px;
  font-weight: 500;
  transition: color 0.15s;
  @apply text-[hsl(var(--brand-accent))] dark:text-[hsl(var(--brand-accent))];
}

.forgot-link:hover {
  opacity: 0.8;
}

/* Remember Me */
.remember-row {
  display: flex;
  align-items: center;
}

.remember-label {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.remember-checkbox {
  width: 16px;
  height: 16px;
  border-radius: 4px;
  cursor: pointer;
  accent-color: var(--brand-checkbox-accent);
}

.remember-text {
  font-size: 13px;
  @apply text-slate-600 dark:text-slate-400;
}

/* shakeAnim ใช้โดย Transition + Alert */
@keyframes shakeAnim {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-6px); }
  50% { transform: translateX(6px); }
  75% { transform: translateX(-4px); }
}

/* Login Footer */
.login-footer {
  margin-top: 32px;
  text-align: center;
}

.footer-text {
  font-size: 12px;
  margin: 0 0 12px;
  @apply text-slate-400 dark:text-slate-600;
}

.footer-badges {
  display: flex;
  justify-content: center;
  gap: 12px;
}

.security-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  font-weight: 500;
  padding: 4px 10px;
  border-radius: 20px;
  @apply bg-slate-100 text-slate-500 dark:bg-slate-900 dark:text-slate-500;
}

/* ── Entrance Animation ──────────────────────────────── */
.login-form-container {
  animation: formFadeIn 0.5s ease-out;
}

@keyframes formFadeIn {
  from {
    opacity: 0;
    transform: translateY(12px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

/* ── Shake Transition (for Alert) ────────────────────── */
.shake-enter-active {
  animation: shakeAnim 0.4s ease-in-out;
}

.shake-leave-active {
  transition: opacity 0.2s ease;
}

.shake-leave-to {
  opacity: 0;
}
</style>

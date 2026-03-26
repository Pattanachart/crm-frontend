// ============================================================
// composables/useLoginForm.ts — Login Form Validation Composable
// Single Responsibility: จัดการ state + validation ของ login form
// ใช้ใน: pages/login.vue
// ============================================================

export interface LoginFormState {
  email: string
  password: string
  rememberMe: boolean
}

export function useLoginForm() {
  // ── Form State ───────────────────────────────────────────────────────────
  const email = ref('')
  const password = ref('')
  const rememberMe = ref(false)

  // ── Error State ──────────────────────────────────────────────────────────
  const emailError = ref<string | null>(null)
  const passwordError = ref<string | null>(null)

  // ── Validation Rules ────────────────────────────────────────────────────
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

  function validateEmail(value: string): string | null {
    if (!value.trim()) return 'Email is required'
    if (!EMAIL_REGEX.test(value)) return 'Please enter a valid email'
    return null
  }

  function validatePassword(value: string): string | null {
    if (!value) return 'Password is required'
    if (value.length < 8) return 'Password must be at least 8 characters'
    return null
  }

  // ── Validate All ────────────────────────────────────────────────────────
  function validate(): boolean {
    emailError.value = validateEmail(email.value)
    passwordError.value = validatePassword(password.value)
    return !emailError.value && !passwordError.value
  }

  // ── Reset ────────────────────────────────────────────────────────────────
  function resetErrors() {
    emailError.value = null
    passwordError.value = null
  }

  // ── Derived ─────────────────────────────────────────────────────────────
  const formValues = computed<LoginFormState>(() => ({
    email: email.value,
    password: password.value,
    rememberMe: rememberMe.value,
  }))

  return {
    // state
    email,
    password,
    rememberMe,
    // errors
    emailError,
    passwordError,
    // actions
    validate,
    resetErrors,
    // derived
    formValues,
  }
}

    <template>
        <div class="error-shell">
            <!-- Background gradient blobs -->
            <div class="blob blob-1" aria-hidden="true" />
            <div class="blob blob-2" aria-hidden="true" />

            <div class="error-card" role="alert" aria-live="polite" aria-labelledby="error-heading" aria-describedby="error-desc">
                <!-- Status Icon -->
                <div class="icon-ring" :class="themeClasses.ring" aria-hidden="true">
                    <Icon v-bind="errorMeta.iconProps" class="icon-svg" :class="themeClasses.text" />
                </div>

                <!-- Error Code -->
                <p class="error-code" :class="themeClasses.code">{{ statusCode }}</p>

                <!-- Heading -->
                <h1 id="error-heading" class="error-heading">{{ heading }}</h1>

                <!-- Description -->
                <p id="error-desc" class="error-desc">{{ description }}</p>

                <!-- Stack trace (dev only) -->
                <details v-if="isDev && error?.stack" class="stack-details">
                    <summary class="stack-summary">Developer Details</summary>
                    <pre class="stack-body">{{ error.stack }}</pre>
                </details>

                <!-- Actions -->
                <div class="error-actions">
                    <Button variant="primary" left-icon="Refresh" aria-label="Retry request" @click="handleClearError">
                        Try Again
                    </Button>
                    <NuxtLink to="/">
                        <Button variant="outline" left-icon="Back">
                            Back to Dashboard
                        </Button>
                    </NuxtLink>
                </div>

                <!-- Footer info -->
                <p class="error-footer">
                    Error ID: <code class="error-id">{{ errorId }}</code>
                    <ClientOnly>
                        <span class="error-time">{{ currentTime }}</span>
                    </ClientOnly>
                </p>
            </div>
        </div>
    </template>

    <script setup lang="ts">
    import type { NuxtError } from '#app'
    import type { CRMIconKey } from '~/components/common/icons/crm-icons'

    const props = defineProps<{
        error: NuxtError
    }>()

    const isDev = process.dev

    // ── Error ID (for support reference) ─────────────────────────
    const errorId = `ERR-${Math.random().toString(36).substring(2, 8).toUpperCase()}`

    // ── Current time ──────────────────────────────────────────────
    const currentTime = useState('error-time', () => new Date().toLocaleString('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
    }))

    // ── Status code parsing ───────────────────────────────────────
    const statusCode = computed(() => props.error?.statusCode ?? 500)

    const heading = computed(() => {
        switch (statusCode.value) {
            case 404: return 'Page Not Found'
            case 403: return 'Access Denied'
            case 401: return 'Unauthorised'
            case 500: return 'Server Error'
            case 503: return 'Service Unavailable'
            default: return 'Something Went Wrong'
        }
    })

    const description = computed(() => {
        if (props.error?.message && !props.error.message.startsWith('Error:')) {
            return props.error.message
        }
        switch (statusCode.value) {
            case 404: return 'The page you are looking for does not exist or has been moved.'
            case 403: return 'You do not have permission to access this resource.'
            case 401: return 'Please log in to continue.'
            case 500: return 'An unexpected server error occurred. Our team has been notified.'
            case 503: return 'The service is temporarily unavailable. Please try again shortly.'
            default: return 'An unexpected error occurred. Please try again or contact support.'
        }
    })

    // ── Error Metadata (Semantic Mapping) ────────────────────

    interface ErrorMetadata {
        iconProps: { icon?: string; name?: CRMIconKey }
        severity: 'error' | 'warning' | 'info'
    }

    const errorMeta = computed<ErrorMetadata>(() => {
        const code = statusCode.value
        
        if (code === 404) {
            return {
                iconProps: { name: 'Search' },
                severity: 'info'
            }
        }
        
        if (code === 403 || code === 401) {
            return {
                iconProps: { name: 'Lock' },
                severity: 'warning'
            }
        }
        
        // 500 / default
        return {
            iconProps: { name: 'Warning' },
            severity: 'error'
        }
    })

    // Prevent typos by pre-computing theme classes (Static Mapping)
    const severityClassMap = {
        error: { ring: 'ring-error', text: 'text-error', code: 'code-error' },
        warning: { ring: 'ring-warning', text: 'text-warning', code: 'code-warning' },
        info: { ring: 'ring-info', text: 'text-info', code: 'code-info' },
    }
    const themeClasses = computed(() => severityClassMap[errorMeta.value.severity])

    // ── Clear error and navigate home ─────────────────────────────
    const handleClearError = () => clearError({ redirect: '/' })

    // ── Page meta ─────────────────────────────────────────────────
    useHead({
        title: `${statusCode.value} — SolutionCRM`,
    })
    </script>

    <style scoped>
    /* ── Shell ─────────────────────────────────────────────────── */
    .error-shell {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        overflow: hidden;
        @apply p-6 bg-slate-50 dark:bg-slate-950;
    }

    /* ── Decorative blobs ──────────────────────────────────────── */
    .blob {
        position: absolute;
        border-radius: 50%;
        filter: blur(80px);
        pointer-events: none;
        opacity: 0.35;
    }

    .blob-1 {
        width: 400px;
        height: 400px;
        top: -100px;
        right: -100px;
        background: radial-gradient(circle, hsl(var(--brand-accent) / 0.3), transparent 70%);
    }

    .blob-2 {
        width: 300px;
        height: 300px;
        bottom: -80px;
        left: -80px;
        background: radial-gradient(circle, hsl(var(--brand-accent) / 0.25), transparent 70%);
    }

    /* ── Card ──────────────────────────────────────────────────── */
    .error-card {
        position: relative;
        z-index: 10;
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        max-width: 520px;
        width: 100%;
        border-radius: 24px;
        border: 1px solid;
        @apply py-12 px-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800;
        box-shadow: var(--shadow-card);
        animation: slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) both;
    }

    @keyframes slideUp {
        from {
            opacity: 0;
            transform: translateY(24px);
        }

        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    /* ── Icon ring ─────────────────────────────────────────────── */
    .icon-ring {
        width: 72px;
        height: 72px;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 2px solid;
        @apply mb-5;
    }

    .icon-svg {
        width: 32px;
        height: 32px;
    }

    /* ── Error code ────────────────────────────────────────────── */
    .error-code {
        font-size: 13px;
        font-weight: 700;
        letter-spacing: 1.5px;
        text-transform: uppercase;
        @apply mb-2;
    }

    /* ── Heading ───────────────────────────────────────────────── */
    .error-heading {
        font-size: 26px;
        font-weight: 800;
        letter-spacing: -0.4px;
        @apply mb-3 text-slate-900 dark:text-slate-100;
    }

    /* ── Description ───────────────────────────────────────────── */
    .error-desc {
        font-size: 14px;
        line-height: 1.7;
        max-width: 380px;
        @apply mb-8 text-slate-500 dark:text-slate-400;
    }

    /* ── Stack trace (dev only) ────────────────────────────────── */
    .stack-details {
        width: 100%;
        text-align: left;
        @apply mb-7;
    }

    .stack-summary {
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        @apply text-slate-500 dark:text-slate-400;
    }

    .stack-body {
        border-radius: 10px;
        font-size: 11px;
        line-height: 1.6;
        overflow: auto;
        max-height: 200px;
        @apply mt-2.5 p-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300;
    }

    /* ── Actions ───────────────────────────────────────────────── */
    .error-actions {
        display: flex;
        flex-wrap: wrap;
        justify-content: center;
        @apply gap-3 mb-7;
    }

    /* ── Footer ────────────────────────────────────────────────── */
    .error-footer {
        font-size: 11px;
        display: flex;
        gap: 12px;
        align-items: center;
        flex-wrap: wrap;
        justify-content: center;
        @apply text-slate-400 dark:text-slate-600;
    }

    .error-id {
        font-family: 'JetBrains Mono', 'Fira Code', monospace;
        font-size: 11px;
        border-radius: 4px;
        @apply py-0.5 px-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400;
    }

    .error-time {
        @apply text-slate-400 dark:text-slate-600;
    }
    </style>

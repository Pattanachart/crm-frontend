<template>
    <div class="error-shell">
        <!-- Background gradient blobs -->
        <div class="blob blob-1" aria-hidden="true" />
        <div class="blob blob-2" aria-hidden="true" />

        <div class="error-card">
            <!-- Status Icon -->
            <div class="icon-ring" :class="iconRingClass" aria-hidden="true">
                <component :is="errorIcon" class="icon-svg" :class="iconColorClass" />
            </div>

            <!-- Error Code -->
            <p class="error-code" :class="codeColorClass">{{ statusCode }}</p>

            <!-- Heading -->
            <h1 class="error-heading">{{ heading }}</h1>

            <!-- Description -->
            <p class="error-desc">{{ description }}</p>

            <!-- Stack trace (dev only) -->
            <details v-if="isDev && error?.stack" class="stack-details">
                <summary class="stack-summary">Developer Details</summary>
                <pre class="stack-body">{{ error.stack }}</pre>
            </details>

            <!-- Actions -->
            <div class="error-actions">
                <button class="btn btn-primary" @click="handleClearError">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" />
                        <path d="M21 3v5h-5" />
                        <path d="M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" />
                        <path d="M8 16H3v5" />
                    </svg>
                    Try Again
                </button>
                <NuxtLink to="/" class="btn btn-outline">
                    <svg class="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                        <polyline points="9 22 9 12 15 12 15 22" />
                    </svg>
                    Back to Dashboard
                </NuxtLink>
            </div>

            <!-- Footer info -->
            <p class="error-footer">
                Error ID: <code class="error-id">{{ errorId }}</code>
                <span class="error-time">{{ currentTime }}</span>
            </p>
        </div>
    </div>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app'

const props = defineProps<{
    error: NuxtError
}>()

const isDev = process.dev

// ── Error ID (for support reference) ─────────────────────────
const errorId = useState('error-id', () =>
    `ERR-${Date.now().toString(36).toUpperCase().slice(-6)}`,
)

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

// ── Icon based on status ─────────────────────────────────────
const errorIcon = computed(() => ({
    render() {
        const code = statusCode.value
        if (code === 404) {
            return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }, [
                h('circle', { cx: '11', cy: '11', r: '8' }),
                h('line', { x1: '21', y1: '21', x2: '16.65', y2: '16.65' }),
                h('line', { x1: '11', y1: '8', x2: '11', y2: '12' }),
                h('line', { x1: '11', y1: '16', x2: '11.01', y2: '16' }),
            ])
        }
        if (code === 403 || code === 401) {
            return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }, [
                h('rect', { x: '3', y: '11', width: '18', height: '11', rx: '2', ry: '2' }),
                h('path', { d: 'M7 11V7a5 5 0 0 1 10 0v4' }),
            ])
        }
        // 500 / default
        return h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.5' }, [
            h('path', { d: 'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z' }),
            h('line', { x1: '12', y1: '9', x2: '12', y2: '13' }),
            h('line', { x1: '12', y1: '17', x2: '12.01', y2: '17' }),
        ])
    }
}))

const iconRingClass = computed(() => {
    if (statusCode.value === 404) return 'ring-blue'
    if (statusCode.value === 403 || statusCode.value === 401) return 'ring-amber'
    return 'ring-red'
})

const iconColorClass = computed(() => {
    if (statusCode.value === 404) return 'text-blue'
    if (statusCode.value === 403 || statusCode.value === 401) return 'text-amber'
    return 'text-red'
})

const codeColorClass = computed(() => {
    if (statusCode.value === 404) return 'code-blue'
    if (statusCode.value === 403 || statusCode.value === 401) return 'code-amber'
    return 'code-red'
})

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
    padding: 24px;
    position: relative;
    overflow: hidden;
    @apply bg-slate-50 dark:bg-slate-950;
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
    background: radial-gradient(circle, rgba(99, 102, 241, 0.3), transparent 70%);
}

.blob-2 {
    width: 300px;
    height: 300px;
    bottom: -80px;
    left: -80px;
    background: radial-gradient(circle, rgba(139, 92, 246, 0.25), transparent 70%);
}

/* ── Card ──────────────────────────────────────────────────── */
.error-card {
    position: relative;
    z-index: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    max-width: 520px;
    width: 100%;
    @apply bg-white dark:bg-slate-900;
    border-radius: 24px;
    padding: 48px 40px;
    border: 1px solid;
    @apply border-slate-200 dark:border-slate-800;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.08);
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
    margin-bottom: 20px;
    border: 2px solid;
}

.icon-ring.ring-red {
    background: rgba(239, 68, 68, 0.08);
    border-color: rgba(239, 68, 68, 0.2);
}

.icon-ring.ring-blue {
    background: rgba(59, 130, 246, 0.08);
    border-color: rgba(59, 130, 246, 0.2);
}

.icon-ring.ring-amber {
    background: rgba(245, 158, 11, 0.08);
    border-color: rgba(245, 158, 11, 0.2);
}

.icon-svg {
    width: 32px;
    height: 32px;
}

.text-red {
    color: #ef4444;
}

.text-blue {
    color: #3b82f6;
}

.text-amber {
    color: #f59e0b;
}

/* ── Error code ────────────────────────────────────────────── */
.error-code {
    font-size: 13px;
    font-weight: 700;
    letter-spacing: 1.5px;
    text-transform: uppercase;
    margin-bottom: 8px;
}

.code-red {
    color: #ef4444;
}

.code-blue {
    color: #3b82f6;
}

.code-amber {
    color: #f59e0b;
}

/* ── Heading ───────────────────────────────────────────────── */
.error-heading {
    font-size: 26px;
    font-weight: 800;
    letter-spacing: -0.4px;
    margin-bottom: 12px;
    @apply text-slate-900 dark:text-slate-100;
}

/* ── Description ───────────────────────────────────────────── */
.error-desc {
    font-size: 14px;
    line-height: 1.7;
    max-width: 380px;
    margin-bottom: 32px;
    @apply text-slate-500 dark:text-slate-400;
}

/* ── Stack trace (dev only) ────────────────────────────────── */
.stack-details {
    width: 100%;
    margin-bottom: 28px;
    text-align: left;
}

.stack-summary {
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    @apply text-slate-500 dark:text-slate-400;
}

.stack-body {
    margin-top: 10px;
    padding: 12px;
    border-radius: 10px;
    font-size: 11px;
    line-height: 1.6;
    overflow: auto;
    max-height: 200px;
    @apply bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300;
}

/* ── Actions ───────────────────────────────────────────────── */
.error-actions {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
    justify-content: center;
    margin-bottom: 28px;
}

.btn {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 10px 20px;
    border-radius: 10px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.18s ease;
    text-decoration: none;
    border: 1px solid transparent;
}

.btn-icon {
    width: 15px;
    height: 15px;
    flex-shrink: 0;
}

.btn-primary {
    @apply bg-indigo-600 text-white border-indigo-600;
}

.btn-primary:hover {
    @apply bg-indigo-700 border-indigo-700;
    transform: translateY(-1px);
    box-shadow: 0 6px 20px rgba(99, 102, 241, 0.35);
}

.btn-outline {
    @apply bg-white border-slate-200 text-slate-700 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300;
}

.btn-outline:hover {
    @apply bg-slate-50 dark:bg-slate-700;
    transform: translateY(-1px);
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
    padding: 2px 6px;
    border-radius: 4px;
    @apply bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400;
}

.error-time {
    @apply text-slate-400 dark:text-slate-600;
}
</style>

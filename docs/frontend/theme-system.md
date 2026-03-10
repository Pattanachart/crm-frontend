# Wealth360 CRM Theme System

This document defines the **theme architecture, color tokens, and dark/light mode implementation** for the **Wealth360 CRM Frontend (Nuxt 3/4)**.

The purpose of this document is to ensure:

• consistent visual identity
• accessible dark/light themes
• predictable UI tokens for AI code generation
• enterprise-grade financial dashboard appearance

This file acts as the **Single Source of Truth for UI color tokens and theming**.

---

# 1. Theme Architecture

The Wealth360 CRM UI supports **two themes**.

| Theme      | Usage                  |
| ---------- | ---------------------- |
| Light Mode | Default workspace      |
| Dark Mode  | Low-light environments |

Theme switching uses **class-based dark mode**.

---

# 2. Tailwind Dark Mode Configuration

File:

```ts
tailwind.config.ts
```

Configuration:

```ts
export default {
  darkMode: "class"
}
```

When dark mode is active:

```html
<html class="dark">
```

---

# 3. Nuxt Color Mode Integration

The project uses the Nuxt module:

```bash
bun add @nuxtjs/color-mode
```

Add to Nuxt config:

```ts
export default defineNuxtConfig({
  modules: ['@nuxtjs/color-mode']
})
```

Example usage:

```vue
<script setup lang="ts">
const colorMode = useColorMode()
</script>

<Button
variant="outline"
size="icon"
@click="colorMode.preference =
colorMode.value === 'dark' ? 'light' : 'dark'"
>

<CRMIcons.Sun v-if="colorMode.value === 'dark'" />
<CRMIcons.Moon v-else />

</Button>
```

---

# 4. Core Theme Tokens

All UI colors must use **semantic tokens**.

Avoid hardcoded colors like:

❌ `bg-white`
❌ `text-black`

Always support dark variants.

---

## Background Colors

| Token              | Light       | Dark              |
| ------------------ | ----------- | ----------------- |
| App Background     | bg-white    | dark:bg-slate-950 |
| Card Background    | bg-white    | dark:bg-slate-900 |
| Section Background | bg-slate-50 | dark:bg-slate-900 |

Example:

```vue
<div class="bg-white dark:bg-slate-950 min-h-screen">
```

---

## Border Colors

| Token          | Light            | Dark                  |
| -------------- | ---------------- | --------------------- |
| Default Border | border-slate-200 | dark:border-slate-800 |

Example:

```vue
<div class="border border-slate-200 dark:border-slate-800">
```

---

## Text Colors

| Token          | Light          | Dark                |
| -------------- | -------------- | ------------------- |
| Primary Text   | text-slate-900 | dark:text-slate-100 |
| Secondary Text | text-slate-500 | dark:text-slate-400 |
| Muted Text     | text-slate-400 | dark:text-slate-500 |

Example:

```vue
<h1 class="text-slate-900 dark:text-slate-100">
Dashboard
</h1>
```

---

# 5. Card Component Theme

All dashboard cards must follow the same theme tokens.

Example:

```vue
<Card class="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">

<CardHeader>

<CardTitle
class="text-sm font-medium text-slate-500 dark:text-slate-400"
>

Total AUM

</CardTitle>

</CardHeader>

</Card>
```

---

# 6. Table Theme

Tables must remain readable in both themes.

Example row:

```vue
<tr class="border-b border-slate-200 dark:border-slate-800">
```

Hover state:

```vue
<tr class="hover:bg-slate-50 dark:hover:bg-slate-800">
```

---

# 7. Badge Color Tokens (CRM Business Logic)

CRM uses **color-coded badges** to represent financial segmentation.

---

## AUM Tier Colors

| Tier   | Color  |
| ------ | ------ |
| Retail | slate  |
| HNW    | blue   |
| UHNWI  | purple |

Example:

```vue
<Badge class="bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300">
HNW
</Badge>
```

---

## Risk Profile Colors

| Risk Level   | Color   |
| ------------ | ------- |
| Conservative | emerald |
| Moderate     | amber   |
| Aggressive   | rose    |

Example:

```vue
<Badge class="bg-emerald-100 text-emerald-700 dark:bg-emerald-900 dark:text-emerald-300">
Conservative
</Badge>
```

---

## Task Status Colors

| Status    | Color   |
| --------- | ------- |
| Pending   | amber   |
| Completed | emerald |

Example:

```vue
<Badge class="bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300">
Pending
</Badge>
```

---

# 8. Chart Color Palette

Charts must follow the CRM color palette.

| Metric       | Color       |
| ------------ | ----------- |
| Retail       | slate-400   |
| HNW          | blue-500    |
| UHNWI        | purple-500  |
| Conservative | emerald-500 |
| Moderate     | amber-500   |
| Aggressive   | rose-500    |

Avoid using light colors like:

❌ `slate-200`
❌ `gray-200`

These become unreadable in dark mode.

---

# 9. Skeleton Loader Colors

Skeleton loaders must support both themes.

Example:

```vue
<Skeleton class="bg-slate-200 dark:bg-slate-800" />
```

---

# 10. Alert Colors

Alerts must follow semantic colors.

| Alert Type | Color   |
| ---------- | ------- |
| Success    | emerald |
| Warning    | amber   |
| Error      | rose    |

Example:

```vue
<Alert variant="destructive">
```

---

# 11. Accessibility (Contrast Rules)

Dark and light themes must meet **WCAG AA contrast standards**.

Minimum contrast ratio:

```
4.5 : 1
```

Safe combinations:

| Background | Text      |
| ---------- | --------- |
| slate-950  | slate-100 |
| white      | slate-900 |

---

# 12. AI Developer Rules

When generating UI code, AI must follow these rules.

1. All components must support dark mode.

2. Every color must include a dark variant.

Exam

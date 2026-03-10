# Wealth360 CRM Dashboard Guidelines

This document defines the **layout, data visualization, component architecture, and data fetching standards** for the **Wealth360 CRM Executive Dashboard and Advisor Workspace**.

This file acts as the **Single Source of Truth** for all dashboard implementations.

The goal is to ensure:

• consistent enterprise-grade dashboard UI
• maintainable Vue component architecture
• predictable AI-generated dashboard code
• high-performance financial analytics UI

---

# 1. Dashboard Layout Architecture

The dashboard must follow a **four-tier visual hierarchy**.

```text
Dashboard
 ├ Risk Alert Banner
 ├ KPI Cards
 ├ Segmentation Charts
 └ Advisor Action Widgets
```

### Layout Overview

1. **Risk Alert Banner**
   Displays high-priority alerts such as portfolio risk mismatch.

2. **Executive KPI Cards**
   Displays high-level business metrics.

3. **Segmentation Analytics Charts**
   Displays multi-dimensional client segmentation.

4. **Advisor Productivity Widgets**
   Displays actionable items such as follow-ups and reminders.

---

# 2. Page Layout Implementation

File:

```text
pages/index.vue
```

Example layout:

```vue
<template>
  <div class="flex flex-col gap-6 p-6">

    <RiskMismatchAlert v-if="hasRiskMismatch" />

    <DashboardKPIs :data="kpiData" :pending="pending" />

    <SegmentationCharts :data="chartData" :pending="pending" />

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">

      <UpcomingBirthdays :data="birthdays" />

      <FollowUpReminders :data="tasks" />

    </div>

  </div>
</template>
```

---

# 3. Dashboard Component Architecture

Dashboard must be broken into **separate components**.

Directory structure:

```text
components/dashboard/
 ├ RiskMismatchAlert.vue
 ├ DashboardKPIs.vue
 ├ SegmentationCharts.vue
 ├ UpcomingBirthdays.vue
 └ FollowUpReminders.vue
```

This ensures:

• easier maintenance
• smaller Vue components
• predictable AI code generation

---

# 4. KPI Cards Standard

KPI cards must use **shadcn-vue Card components**.

Grid layout:

```text
grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4
```

Required KPIs:

• Total AUM
• Total Active Clients
• Pending Tasks
• Monthly Net Inflow

Example:

```vue
<Card>

<CardHeader class="flex flex-row items-center justify-between pb-2">

<CardTitle class="text-sm font-medium text-slate-500">
Total AUM
</CardTitle>

<CRMIcons.Portfolio
class="w-4 h-4 text-slate-400"
aria-hidden="true"
/>

</CardHeader>

<CardContent>

<div class="text-2xl font-bold">
{{ formatCurrency(1250000000) }}
</div>

<p class="text-xs text-emerald-500">
+2.5% from last month
</p>

</CardContent>

</Card>
```

---

# 5. Currency Formatting Standard (THB)

All monetary values must use the centralized formatter.

File:

```text
utils/formatCurrency.ts
```

Implementation:

```ts
export const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('th-TH', {
    style: 'currency',
    currency: 'THB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value)
}
```

Example usage:

```ts
formatCurrency(1250000000)
// → ฿1,250,000,000
```

This avoids inconsistent financial formatting.

---

# 6. Segmentation Analytics Charts

Charts must visualize CRM segmentation logic.

Required charts:

### AUM Tier Distribution

Chart type:

Donut / Pie Chart

Segments:

| Tier   | Definition   |
| ------ | ------------ |
| Retail | < 50K THB    |
| HNW    | 50K–500K THB |
| UHNWI  | > 500K THB   |

---

### Risk Profile Distribution

Chart type:

Bar Chart

Segments:

| Profile      |
| ------------ |
| Conservative |
| Moderate     |
| Aggressive   |

---

### Investor Type Breakdown

Chart type:

Pie Chart

Segments:

| Type          |
| ------------- |
| Individual    |
| Institutional |

---

# 7. Chart Color Tokens

Charts must follow CRM Design Tokens.

| Segment      | Color       |
| ------------ | ----------- |
| Retail       | slate-400   |
| HNW          | blue-500    |
| UHNWI        | purple-500  |
| Conservative | emerald-500 |
| Moderate     | amber-500   |
| Aggressive   | rose-500    |

Example mapping:

```ts
const riskColors = {
  conservative: "emerald-500",
  moderate: "amber-500",
  aggressive: "rose-500"
}
```

---

# 8. Risk Mismatch Alert System

This is a **core CRM intelligence feature**.

The alert must appear **above KPI cards**.

Example:

```vue
<Alert variant="destructive" class="mb-4">

<CRMIcons.Error class="w-4 h-4" aria-hidden="true" />

<AlertTitle class="font-semibold">
Risk Mismatch Detected
</AlertTitle>

<AlertDescription class="flex items-center justify-between">

<span>
3 clients have portfolio risks exceeding their defined profile.
</span>

<Button variant="outline" size="sm" class="h-8">
Review Portfolios
</Button>

</AlertDescription>

</Alert>
```

---

# 9. Advisor Productivity Widgets

Widgets must promote advisor productivity.

### Upcoming Birthdays

Display clients with birthdays within **7 days**.

Widget items:

• client name
• birthday date
• quick email action

Example action icon:

```text
CRMIcons.Communications
```

---

### Follow-up Reminder List

Tasks must be sorted by:

```sql
ORDER BY follow_up_date ASC
```

Task status badge tokens:

| Status    | Color   |
| --------- | ------- |
| Pending   | amber   |
| Completed | emerald |

---

# 10. Nuxt 3 Data Fetching Standard

Use Nuxt composables for dashboard data.

Example:

```vue
<script setup lang="ts">

const { data, pending, error } =
await useFetch('/api/v1/dashboard/summary')

</script>
```

---

# 11. Loading State

During data fetch, show Skeleton loaders.

Example:

```vue
<div v-if="pending">

<div class="grid grid-cols-4 gap-4">

<Skeleton
v-for="i in 4"
:key="i"
class="h-[120px] w-full rounded-xl"
/>

</div>

</div>
```

---

# 12. Error State

If API fails, show fallback UI.

Example:

```vue
<Alert variant="destructive">

<AlertTitle>
Failed to load dashboard data
</AlertTitle>

</Alert>
```

Never leave empty UI.

---

# 13. Performance Guidelines

Dashboard must remain responsive.

Required practices:

• Lazy load charts
• Avoid large synchronous computations
• Virtualize large tables
• Cache API responses where possible

Charts must not block initial page render.

---

# 14. AI Developer Instructions

When generating dashboard UI, AI must follow these rules.

1. Split dashboard into reusable components.

2. Use shadcn-vue components:
   Card, Alert, Button, Badge.

3. Use `CRMIcons` registry.

4. Use `useFetch` or `useAsyncData`.

5. Use `<Skeleton>` during loading.

6. Format all currency values using `formatCurrency`.

7. Follow CRM color tokens for charts.

---

# 15. Summary

These dashboard guidelines ensure that the Wealth360 CRM dashboard provides:

• clear financial analytics
• actionable insights for advisors
• enterprise-grade dashboard UI
• maintainable component architecture

# Wealth360 CRM Frontend UI Rules

This document defines the official UI development standards for the **Wealth360 CRM Frontend (Nuxt 3/4)**.

This file serves as the **Single Source of Truth** for developers and AI coding assistants.

The objective is to ensure:

• consistent UI architecture
• scalable component system
• enterprise-grade CRM dashboard design
• predictable AI-generated UI

---

# 1. UI Architecture Principles

All UI must follow these principles.

Component-driven architecture
Reusable components
Consistent visual tokens
Predictable layout patterns

Pages must **never implement raw HTML + Tailwind** when reusable components exist.

Always prefer the design system.

---

# 2. Design System Foundation

The CRM frontend is built on the following UI stack.

Primary UI components:

**shadcn-vue**

Data table system:

**TanStack Table**

Virtualized rendering:

**@tanstack/vue-virtual**

Form validation:

**VeeValidate**

Icons:

**lucide-vue-next (primary)**
**Iconify (fallback)**

These libraries are mandatory.

---

# 3. Layout Standard

All pages must use the main application layout.

Location:

```text
layouts/default.vue
```

Standard layout structure:

```text
Page
 ├ PageHeader
 ├ PageToolbar
 └ PageContent
```

Example:

```vue
<PageContainer>

<PageHeader title="Clients" />

<PageToolbar>
<ClientSearch />
<AddClientButton />
</PageToolbar>

<PageContent>
<ClientTable />
</PageContent>

</PageContainer>
```

---

# 4. Spacing System

Use Tailwind spacing tokens only.

| Usage           | Tailwind Class |
| --------------- | -------------- |
| Small gap       | gap-2          |
| Normal gap      | gap-4          |
| Large gap       | gap-6          |
| Section spacing | mb-6           |

Page padding:

```text
p-6
```

Avoid arbitrary spacing values.

---

# 5. Component Usage Rule (shadcn-vue)

AI must **always use shadcn-vue components**.

❌ Not allowed:

```vue
<button class="bg-blue-600 text-white px-4 py-2">
Add Client
</button>
```

✅ Correct approach:

```vue
<Button>
Add Client
</Button>
```

Example with icon:

```vue
<Button class="flex items-center gap-2">

<CRMIcons.Add class="w-4 h-4" aria-hidden="true" />

Add Client

</Button>
```

Core components:

Button
Input
Card
Badge
Dialog
DropdownMenu

---

# 6. Data Table Standard (TanStack Table)

All production data tables must use **TanStack Table**.

Required modules:

Clients
Portfolios
Transactions
Communication Logs

Features required:

Sorting
Filtering
Pagination
Column visibility

Large datasets must enable virtualization.

Example:

```vue
<DataTable
:columns="columns"
:data="clients"
/>
```

Virtualization:

```ts
import { useVirtualizer } from "@tanstack/vue-virtual"
```

---

# 7. Form Standard (VeeValidate + shadcn)

All forms must use **VeeValidate** integrated with shadcn-vue.

Example form structure:

```vue
<Form @submit="onSubmit">

<FormField name="clientName">

<FormItem>

<FormLabel>Client Name</FormLabel>

<FormControl>
<Input />
</FormControl>

<FormMessage />

</FormItem>

</FormField>

</Form>
```

This structure automatically handles:

• validation
• error state
• accessibility

---

# 8. Form Error Handling

Error states must **not be implemented manually**.

❌ Not allowed:

```vue
<Input class="border-red-500" />
<p class="text-red-500">Required</p>
```

✅ Correct approach:

Use **FormMessage** component.

```vue
<FormMessage />
```

shadcn-vue will automatically apply:

• red border
• error message
• accessible state

---

# 9. Dashboard Widget Standard

Dashboard widgets must use Card components.

Example:

```vue
<Card>

<CardHeader>
<CardTitle>Total Clients</CardTitle>
</CardHeader>

<CardContent>
<span class="text-2xl font-semibold">
1245
</span>
</CardContent>

</Card>
```

---

# 10. CRM Design Tokens (Business Logic)

CRM segmentation must use consistent UI tokens.

---

## AUM Tier Badge

| Tier   | Color  |
| ------ | ------ |
| Retail | slate  |
| HNW    | blue   |
| UHNWI  | purple |

Example:

```vue
<Badge class="bg-blue-100 text-blue-700">
HNW
</Badge>
```

---

## Risk Profile Badge

| Profile      | Tailwind Color |
| ------------ | -------------- |
| Conservative | emerald        |
| Moderate     | amber          |
| Aggressive   | rose           |

Example:

```vue
<Badge class="bg-emerald-100 text-emerald-700">
Conservative
</Badge>
```

---

## Task Status Badge

| Status    | Color   |
| --------- | ------- |
| Pending   | amber   |
| Completed | emerald |

Example:

```vue
<Badge class="bg-amber-100 text-amber-700">
Pending
</Badge>
```

---

# 11. Search Input Pattern

Search inputs must include icons.

```vue
<div class="relative">

<CRMIcons.Search
class="absolute left-3 top-2 w-4 h-4 text-slate-400"
/>

<Input class="pl-9" />

</div>
```

---

# 12. Empty State Pattern

All modules must support empty states.

```vue
<div class="flex flex-col items-center py-12">

<CRMIcons.Clients
class="w-12 h-12 text-slate-300"
/>

<p class="text-sm text-slate-500">
No clients found
</p>

</div>
```

---

# 13. Loading State

Loading states must use Skeleton loaders.

```vue
<Skeleton class="h-4 w-full" />
```

Never leave empty loading areas.

---

# 14. Modal Pattern

All dialogs must use shadcn Dialog.

```vue
<Dialog>

<DialogContent>

<DialogHeader>
<DialogTitle>Edit Client</DialogTitle>
</DialogHeader>

</DialogContent>

</Dialog>
```

---

# 15. Accessibility (A11y)

Accessibility rules:

Decorative icons must include:

```text
aria-hidden="true"
```

Interactive elements must include labels.

Example:

```text
aria-label="Edit client"
```

---

# 16. AI Developer Rules

When AI generates UI code:

1. Use shadcn-vue components.
2. Use TanStack Table for data tables.
3. Use VeeValidate for forms.
4. Use CRMIcons registry.
5. Follow CRM design tokens.
6. Never write raw Tailwind UI when components exist.

---

# 17. Summary

These UI rules ensure that the Wealth360 CRM frontend maintains:

• consistent UI architecture
• scalable component system
• predictable UI patterns
• enterprise-grade CRM dashboard design

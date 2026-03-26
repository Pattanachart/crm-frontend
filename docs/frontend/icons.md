# Wealth360 CRM Frontend Icon Standard

This document defines the official **icon usage rules and implementation strategy** for the **Wealth360 CRM Frontend** (Nuxt 3/4).

This file acts as the **Single Source of Truth** for both developers and AI coding assistants.

The goal is to ensure:

• consistent UI design
• professional enterprise dashboard appearance
• predictable icon usage
• AI-assisted code generation compatibility

---

# 1. Icon System Architecture

The system uses a **two-layer icon architecture** for flexibility and maintainability.

Primary icon system:

lucide-vue-next

Fallback icon system:

@iconify/vue

Architecture:

Lucide → default icons
Iconify → fallback icons when Lucide does not contain the required icon

Benefits:

• consistent design language
• tree-shaking optimized SVG icons
• flexible fallback support

Installation:

```bash
bun add lucide-vue-next @iconify/vue
```

---

# 2. Strict Rules (Mandatory)

To maintain enterprise UI standards, the following rules are mandatory.

### ❌ No Emoji Icons

Emoji icons are strictly prohibited in production UI.

Examples:

❌ 🔍
❌ 👥
❌ ✕
❌ →
❌ ↑↓

Always replace them with SVG icons.

---

### ❌ No Mixed Icon Libraries

Do not install additional icon libraries.

The following are not allowed:

❌ FontAwesome
❌ Bootstrap Icons
❌ Material Icons (direct package)

Only use:

lucide-vue-next
@iconify/vue

---

### ✅ SVG Only

All icons must be SVG-based to ensure:

• resolution independence
• visual consistency
• performance optimization

---

# 3. Visual Standards (Tailwind CSS)

Icons must follow the size and color tokens defined below.

---

## Icon Size Standard

| Usage Context             | Tailwind Class | Size |
| ------------------------- | -------------- | ---- |
| Inline Table / Small UI   | w-4 h-4        | 16px |
| Standard Button / Sidebar | w-5 h-5        | 20px |
| Dashboard Header Icons    | w-6 h-6        | 24px |
| Large Empty State Icons   | w-12 h-12      | 48px |

---

## Icon Color Standard

Default icons:

```
text-slate-500
```

Secondary icons:

```
text-slate-400
```

Primary action:

```
text-blue-600
```

Success state:

```
text-emerald-500
```

Danger state:

```
text-red-500
```

Warning state:

```
text-amber-500
```

---

# 4. Central Icon Registry (Production Best Practice)

Icons must **not be imported randomly across pages**.

Instead, the project uses a **Central Icon Registry Pattern**.

File location:

```
components/icons/crm-icons.ts
```

This registry ensures:

• consistent icon usage
• easier system-wide changes
• predictable naming for AI code generation

Example implementation:

```ts
import {
LayoutDashboard,
Users,
Wallet,
CheckSquare,
Mail,
Plus,
Pencil,
Trash,
Eye,
Search,
ArrowUpDown,
Filter,
CheckCircle,
AlertCircle,
TrendingUp,
ShieldAlert,
FileLock,
History
} from "lucide-vue-next"

export const CRMIcons = {

Dashboard: LayoutDashboard,
Clients: Users,
Portfolio: Wallet,
Tasks: CheckSquare,
Communications: Mail,

Add: Plus,
Edit: Pencil,
Delete: Trash,
View: Eye,

Search: Search,
Sort: ArrowUpDown,
Filter: Filter,

Success: CheckCircle,
Error: AlertCircle,

AUMGrowth: TrendingUp,
RiskProfile: ShieldAlert,
SecureReport: FileLock,
AuditLog: History

} as const
```

---

# 5. Icon Usage Example

Always import icons from the registry.

Example:

```vue
<script setup>
import { CRMIcons } from "@/components/icons/crm-icons"
</script>

<button class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md">

<CRMIcons.Add class="w-4 h-4" aria-hidden="true" />

<span>Add New Client</span>

</button>
```

---

# 6. Iconify Fallback Usage

If the required icon does not exist in Lucide, use Iconify.

Example:

```vue
<script setup>
import { Icon } from "@iconify/vue"
</script>

<Icon icon="mdi:calendar" class="w-4 h-4 text-slate-500" />
```

Recommended icon sets:

mdi
tabler
heroicons

Examples:

mdi:calendar
tabler:chart-bar
heroicons:banknotes

---

# 7. Accessibility (A11y)

Decorative icons must include:

```
aria-hidden="true"
```

Example:

```
<CRMIcons.Search class="w-4 h-4" aria-hidden="true" />
```

If the icon conveys meaning, include:

```
aria-label
```

Example:

```
<CRMIcons.Error aria-label="Error status" />
```

---

# 8. Core CRM Icon Mapping

The following icons represent core CRM features.

| CRM Module        | Icon            | Reason                     |
| ----------------- | --------------- | -------------------------- |
| Dashboard         | LayoutDashboard | Main analytics overview    |
| Client Management | Users           | Investor profiles          |
| Portfolio         | Wallet          | Asset holdings             |
| Task System       | CheckSquare     | Advisor tasks              |
| Communication     | Mail            | Email & notifications      |
| AUM Growth        | TrendingUp      | Asset growth               |
| Risk Profile      | ShieldAlert     | Risk alerts                |
| Secure Reports    | FileLock        | Password-protected reports |
| Audit Logs        | History         | Communication tracking     |

---

# 9. AI Developer Instructions

When generating UI code for this repository, AI assistants must follow these rules.

1. Always check the **CRMIcons registry first**

2. Prefer icons from the registry instead of importing directly

3. Never use emoji icons

4. Use Lucide icons by default

5. Use Iconify only if the icon does not exist in Lucide

6. Follow icon size standards

7. Follow icon color standards

8. Include accessibility attributes when necessary

---

# 10. Example Components

Search input:

```vue
<div class="relative">

<CRMIcons.Search
class="absolute left-3 top-2 w-4 h-4 text-slate-400"
aria-hidden="true"
/>

<input
class="pl-9 border rounded"
/>

</div>
```

---

Add client button:

```vue
<button class="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-md">

<CRMIcons.Add class="w-4 h-4" aria-hidden="true" />

Add Client

</button>
```

---

Sortable table column:

```vue
<CRMIcons.Sort
class="w-4 h-4 text-slate-400"
aria-hidden="true"
/>
```

---

# 11. Summary

This icon standard ensures that the Wealth360 CRM frontend maintains:

• consistent visual language
• scalable UI architecture
• predictable icon usage
• enterprise-grade dashboard design
• compatibility with AI-assisted development

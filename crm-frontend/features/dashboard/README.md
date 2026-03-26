# Dashboard Feature

## Structure
```
dashboard/
├── components/
│   ├── AUMChart.vue
│   ├── ClientSegmentation.vue
│   ├── KPICard.vue
│   ├── RiskMismatchAlert.vue
│   └── UpcomingTasks.vue
├── composables/
│   └── useDashboard.ts
├── services/
│   └── dashboardService.ts
├── stores/
│   └── dashboardStore.ts
├── types/
│   └── dashboard.ts
└── index.ts
```

## Dependencies
- `~/utils/formatCurrency`
- `~/utils/formatDate`
- `~/components/ui/*`
- `~/components/icons/*`

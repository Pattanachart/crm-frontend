# Clients Feature

## Structure
```
clients/
├── components/
│   ├── ClientTable.vue
│   ├── ClientDetail.vue
│   ├── ClientForm.vue
│   └── ClientSearch.vue
├── composables/
│   ├── useClients.ts
│   └── useClientValidation.ts
├── services/
│   └── clientService.ts
├── stores/
│   └── clientStore.ts
├── types/
│   └── client.ts
├── validation/
│   └── clientSchema.ts
└── index.ts
```

## Dependencies
- `~/utils/formatCurrency`
- `~/utils/formatDate`
- `~/components/ui/*`
- `~/components/icons/*`
- `~/validation/*`

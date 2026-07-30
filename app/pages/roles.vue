<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'panel', middleware: 'auth' })

interface RoleRow {
  id: number
  name: string
  permissions: { id: number, name: string }[]
}

const { data: roles, status, error } = await useFetch<RoleRow[]>('/api/backend/roles')

const columns: TableColumn<RoleRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Rol' },
  {
    id: 'permissions',
    header: 'Permisos',
    cell: ({ row }) => row.original.permissions.map(p => p.name).join(', ') || '—'
  }
]
</script>

<template>
  <UDashboardPanel id="roles">
    <template #header>
      <UDashboardNavbar title="Roles">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UAlert
        v-if="status === 'error'"
        color="error"
        variant="subtle"
        :title="error?.statusMessage ?? 'No se pudo consultar el backend'"
      />
      <UTable v-else :data="roles ?? []" :columns="columns" :loading="status === 'pending'" />
    </template>
  </UDashboardPanel>
</template>

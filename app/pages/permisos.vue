<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'panel', middleware: 'auth' })

interface PermissionRow {
  id: number
  name: string
  guard_name: string
}

const { data: permissions, status, error } = await useFetch<PermissionRow[]>('/api/backend/permissions')

const columns: TableColumn<PermissionRow>[] = [
  { accessorKey: 'id', header: 'ID' },
  { accessorKey: 'name', header: 'Permiso' },
  { accessorKey: 'guard_name', header: 'Guard' }
]
</script>

<template>
  <UDashboardPanel id="permisos">
    <template #header>
      <UDashboardNavbar title="Permisos">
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
      <UTable v-else :data="permissions ?? []" :columns="columns" :loading="status === 'pending'" />
    </template>
  </UDashboardPanel>
</template>

<script setup lang="ts">
definePageMeta({ layout: 'panel', middleware: 'auth' })

const { user } = useUserSession()

interface MeResponse {
  user: { id: number, name: string, email: string }
  roles: string[]
  permissions: string[]
}

const { data: me, status, error, refresh } = await useFetch<MeResponse>('/api/backend/user')
</script>

<template>
  <UDashboardPanel id="dashboard">
    <template #header>
      <UDashboardNavbar title="Panel">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>
      </UDashboardNavbar>
    </template>

    <template #body>
      <UCard class="mb-4">
        <template #header>
          <h2 class="font-medium">
            Sesión (cookie sellada)
          </h2>
        </template>
        <p><span class="font-medium">Nombre:</span> {{ user?.name }}</p>
        <p><span class="font-medium">Correo:</span> {{ user?.email }}</p>
      </UCard>

      <UCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="font-medium">
              GET /api/backend/user (proxy autenticado en vivo)
            </h2>
            <UButton size="xs" variant="ghost" icon="i-lucide-refresh-cw" @click="refresh()" />
          </div>
        </template>

        <UAlert
          v-if="status === 'error'"
          color="error"
          variant="subtle"
          :title="error?.statusMessage ?? 'No se pudo consultar el backend'"
        />

        <template v-else>
          <p class="mb-2">
            <span class="font-medium">Roles:</span>
            <span v-if="me?.roles?.length">{{ me.roles.join(', ') }}</span>
            <span v-else class="text-gray-400">— sin roles —</span>
          </p>
          <p>
            <span class="font-medium">Permisos:</span>
            <span v-if="me?.permissions?.length">{{ me.permissions.join(', ') }}</span>
            <span v-else class="text-gray-400">— sin permisos —</span>
          </p>
        </template>
      </UCard>
    </template>
  </UDashboardPanel>
</template>

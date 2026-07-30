<script setup lang="ts">
import type { NavigationMenuItem } from '@nuxt/ui'

const router = useRouter()
const { session } = useUserSession()

const permissions = computed(() => session.value?.permissions ?? [])

const links = computed<NavigationMenuItem[]>(() => {
  const items: NavigationMenuItem[] = [
    { label: 'Panel', icon: 'i-lucide-layout-dashboard', to: '/dashboard' }
  ]

  if (permissions.value.includes('roles.ver')) {
    items.push({ label: 'Roles', icon: 'i-lucide-shield', to: '/roles' })
  }
  if (permissions.value.includes('permisos.ver')) {
    items.push({ label: 'Permisos', icon: 'i-lucide-key', to: '/permisos' })
  }
  if (permissions.value.includes('usuarios.ver')) {
    items.push({ label: 'Usuarios', icon: 'i-lucide-users', to: '/usuarios' })
  }

  return items
})

const groups = computed(() => [{
  id: 'links',
  label: 'Ir a',
  items: links.value.map(({ label, icon, to }) => ({ label, icon, to }))
}])

defineShortcuts({
  'g-d': () => router.push('/dashboard'),
  'g-r': () => router.push('/roles'),
  'g-p': () => router.push('/permisos'),
  'g-u': () => router.push('/usuarios')
})

const tour = usePanelTour()
const tourSeen = useCookie<boolean>('tour-seen', { default: () => false })

onMounted(() => {
  if (!tourSeen.value) {
    tour.start()
  }
})

watch(tour.open, (isOpen) => {
  if (!isOpen) {
    tourSeen.value = true
  }
})
</script>

<template>
  <UDashboardGroup unit="rem">
    <UDashboardSidebar
      id="panel"
      collapsible
      resizable
      class="bg-elevated/25"
      :ui="{ footer: 'lg:border-t lg:border-default' }"
    >
      <template #header="{ collapsed }">
        <div id="tour-brand">
          <UButton
            icon="i-lucide-graduation-cap"
            :label="collapsed ? undefined : 'EPITA UNAP'"
            color="neutral"
            variant="ghost"
            block
            :square="collapsed"
            class="pointer-events-none"
          />
        </div>
      </template>

      <template #default="{ collapsed }">
        <div id="tour-search">
          <UDashboardSearchButton :collapsed="collapsed" class="bg-transparent ring-default" />
        </div>

        <div id="tour-nav">
          <UNavigationMenu
            :collapsed="collapsed"
            :items="links"
            orientation="vertical"
            tooltip
            popover
          />
        </div>
      </template>

      <template #footer="{ collapsed }">
        <div id="tour-user-menu" class="w-full">
          <UserMenu :collapsed="collapsed" />
        </div>
      </template>
    </UDashboardSidebar>

    <UDashboardSearch :groups="groups" />

    <UPopover
      :open="tour.open.value"
      :reference="tour.reference.value"
      :content="{ side: tour.current.value?.side ?? 'bottom', sideOffset: 8 }"
      :dismissible="false"
    >
      <template #content>
        <div class="w-72 p-4">
          <p class="mb-1 font-semibold text-highlighted">
            {{ tour.current.value?.title }}
          </p>
          <p class="mb-4 text-sm text-muted">
            {{ tour.current.value?.body }}
          </p>
          <div class="flex items-center justify-between">
            <span class="text-xs text-dimmed">{{ tour.index.value + 1 }} / {{ tour.total.value }}</span>
            <div class="flex gap-2">
              <UButton size="xs" color="neutral" variant="ghost" @click="tour.finish()">
                Saltar
              </UButton>
              <UButton
                v-if="tour.hasPrev.value"
                size="xs"
                color="neutral"
                variant="soft"
                @click="tour.prev()"
              >
                Atrás
              </UButton>
              <UButton size="xs" @click="tour.next()">
                {{ tour.hasNext.value ? 'Siguiente' : 'Listo' }}
              </UButton>
            </div>
          </div>
        </div>
      </template>
    </UPopover>

    <slot />
  </UDashboardGroup>
</template>

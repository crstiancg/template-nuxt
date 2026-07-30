<script setup lang="ts">
import { refDebounced } from '@vueuse/core'
import type { DropdownMenuItem, TableColumn } from '@nuxt/ui'

definePageMeta({ layout: 'panel', middleware: 'auth' })

interface UserRow {
  id: number
  name: string
  email: string
  roles: { id: number, name: string }[]
}

interface PaginatedUsers {
  data: UserRow[]
  current_page: number
  last_page: number
  per_page: number
  total: number
}

interface RoleOption {
  id: number
  name: string
}

const page = ref(1)
const searchInput = ref('')
const search = refDebounced(searchInput, 300)
const ALL_ROLES = '__all__'
const roleFilter = ref(ALL_ROLES)

const query = computed(() => ({
  page: page.value,
  search: search.value || undefined,
  role: roleFilter.value === ALL_ROLES ? undefined : roleFilter.value
}))

const { data: users, status, error, refresh } = await useFetch<PaginatedUsers>('/api/backend/users', {
  query,
  watch: [query]
})

const { data: roles } = await useFetch<RoleOption[]>('/api/backend/roles')

const roleFilterItems = computed(() => [
  { label: 'Todos los roles', value: ALL_ROLES },
  ...(roles.value ?? []).map(role => ({ label: role.name, value: role.name }))
])

watch([search, roleFilter], () => {
  page.value = 1
})

const formOpen = ref(false)
const formEdit = ref(false)
const userFormRef = ref<{
  setData: (user: UserRow) => void
  resetForm: () => void
} | null>(null)

async function openCreate() {
  formEdit.value = false
  formOpen.value = true
  await nextTick()
  userFormRef.value?.resetForm()
}

async function openEdit(user: UserRow) {
  formEdit.value = true
  formOpen.value = true
  await nextTick()
  userFormRef.value?.setData(user)
}

function onSaved() {
  formOpen.value = false
  refresh()
}

function actionItems(user: UserRow): DropdownMenuItem[] {
  return [
    { label: 'Editar usuario', icon: 'i-lucide-pencil', onSelect: () => openEdit(user) },
    { label: 'Eliminar (no disponible aún)', icon: 'i-lucide-trash-2', color: 'error', disabled: true }
  ]
}

const tour = useUsuariosTour()
const panelTour = usePanelTour()

function startTour() {
  panelTour.finish()
  tour.start(0)
}

const columns: TableColumn<UserRow>[] = [
  { id: 'avatar', header: '' },
  { accessorKey: 'name', header: 'Nombre' },
  { accessorKey: 'email', header: 'Correo' },
  {
    id: 'roles',
    header: 'Roles',
    cell: ({ row }) => row.original.roles.map(r => r.name).join(', ') || '—'
  },
  { id: 'actions', header: '' }
]
</script>

<template>
  <UDashboardPanel id="usuarios">
    <template #header>
      <UDashboardNavbar title="Usuarios">
        <template #leading>
          <UDashboardSidebarCollapse />
        </template>

        <template #right>
          <UButton
            icon="i-lucide-circle-help"
            color="neutral"
            variant="ghost"
            aria-label="Ver tour de esta página"
            @click="startTour"
          />
        </template>
      </UDashboardNavbar>

      <UDashboardToolbar>
        <template #left>
          <UInput
            id="tour-usuarios-search"
            v-model="searchInput"
            icon="i-lucide-search"
            placeholder="Buscar por nombre o correo..."
            class="w-64"
          />
          <USelect
            id="tour-usuarios-filter"
            v-model="roleFilter"
            :items="roleFilterItems"
            class="w-48"
          />
        </template>

        <template #right>
          <UButton id="tour-usuarios-create" icon="i-lucide-user-plus" @click="openCreate">
            Registrar usuario
          </UButton>
        </template>
      </UDashboardToolbar>
    </template>

    <template #body>
      <UAlert
        v-if="status === 'error'"
        color="error"
        variant="subtle"
        :title="error?.statusMessage ?? 'No se pudo consultar el backend'"
      />
      <UCard v-else class="shrink-0" :ui="{ body: '!p-0' }">
        <UTable :data="users?.data ?? []" :columns="columns" :loading="status === 'pending'">
          <template #avatar-cell="{ row }">
            <div :id="row.index === 0 ? 'tour-usuarios-table' : undefined">
              <UAvatar :alt="row.original.name" size="sm" />
            </div>
          </template>

          <template #actions-cell="{ row }">
            <div :id="row.index === 0 ? 'tour-usuarios-actions' : undefined">
              <UDropdownMenu :items="actionItems(row.original)">
                <UButton icon="i-lucide-ellipsis-vertical" color="neutral" variant="ghost" size="xs" />
              </UDropdownMenu>
            </div>
          </template>
        </UTable>

        <template v-if="users && users.total > users.per_page" #footer>
          <div id="tour-usuarios-pagination" class="flex justify-center">
            <UPagination
              v-model:page="page"
              :total="users.total"
              :items-per-page="users.per_page"
            />
          </div>
        </template>
      </UCard>
    </template>
  </UDashboardPanel>

  <UModal v-model:open="formOpen" :title="formEdit ? 'Editar usuario' : 'Registrar usuario'">
    <template #body>
      <UsuariosUsuarioForm
        ref="userFormRef"
        :edit="formEdit"
        @save="onSaved"
        @cancel="formOpen = false"
      />
    </template>
  </UModal>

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
</template>

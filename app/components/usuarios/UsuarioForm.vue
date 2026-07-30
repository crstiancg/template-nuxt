<script setup lang="ts">
interface RoleOption {
  id: number
  name: string
}

interface EditableUser {
  id: number
  name: string
  email: string
  roles?: { id: number, name: string }[]
}

const props = defineProps<{
  edit?: boolean
}>()

const emit = defineEmits<{
  save: []
  cancel: []
}>()

const toast = useToast()

const { data: roles } = useFetch<RoleOption[]>('/api/backend/roles')
const roleItems = computed(() => (roles.value ?? []).map(role => ({ label: role.name, value: role.name })))

const userId = ref<number | null>(null)
const name = ref('')
const email = ref('')
const password = ref('')
const selectedRoles = ref<string[]>([])
const saving = ref(false)
const errorMessage = ref('')
const show = ref(false)

function setData(user: EditableUser) {
  userId.value = user.id
  name.value = user.name
  email.value = user.email
  password.value = ''
  selectedRoles.value = (user.roles ?? []).map(role => role.name)
  errorMessage.value = ''
}

function resetForm() {
  userId.value = null
  name.value = ''
  email.value = ''
  password.value = ''
  selectedRoles.value = []
  errorMessage.value = ''
}

async function submit() {
  errorMessage.value = ''

  if (!props.edit && !password.value) {
    errorMessage.value = 'La contraseña es requerida'
    return
  }

  saving.value = true

  try {
    const body: Record<string, unknown> = {
      name: name.value,
      email: email.value,
      roles: selectedRoles.value
    }
    if (password.value) {
      body.password = password.value
    }

    if (props.edit) {
      await $fetch(`/api/backend/users/${userId.value}`, { method: 'PUT', body })
    } else {
      await $fetch('/api/backend/users', { method: 'POST', body })
    }

    toast.add({
      title: props.edit ? 'Usuario actualizado' : 'Usuario registrado',
      description: `${name.value} se ${props.edit ? 'actualizó' : 'registró'} correctamente.`,
      color: 'success',
      icon: 'i-lucide-circle-check'
    })

    emit('save')
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage ?? 'No se pudo guardar el usuario'

    toast.add({
      title: 'No se pudo guardar',
      description: errorMessage.value,
      color: 'error',
      icon: 'i-lucide-circle-alert'
    })
  } finally {
    saving.value = false
  }
}

defineExpose({ setData, resetForm })
</script>

<template>
  <div>
    <UAlert
      v-if="errorMessage"
      color="error"
      variant="subtle"
      :title="errorMessage"
      class="mb-4"
    />

    <div class="flex flex-col gap-4">
      <UFormField label="Nombre">
        <UInput v-model="name" placeholder="Nombre completo" class="w-full" />
      </UFormField>

      <UFormField label="Correo">
        <UInput v-model="email" type="email" placeholder="correo@ejemplo.com" class="w-full" />
      </UFormField>

      <UFormField :label="edit ? 'Contraseña (dejar en blanco para no cambiar)' : 'Contraseña'">
        <UInput v-model="password" :type="show ? 'text' : 'password'"  :ui="{ trailing: 'pe-1' }" placeholder="••••••••" class="w-full">
         <template #trailing>
            <UButton
              color="neutral"
              variant="link"
              size="sm"
              :icon="show ? 'i-lucide-eye-off' : 'i-lucide-eye'"
              :aria-label="show ? 'Hide password' : 'Show password'"
              :aria-pressed="show"
              aria-controls="password"
              @click="show = !show"
            />
          </template>
        </UInput>
      </UFormField>

      <UFormField label="Roles">
        <UCheckboxGroup v-model="selectedRoles" :items="roleItems" />
      </UFormField>
    </div>

    <div class="mt-6 flex justify-end gap-2">
      <UButton color="neutral" variant="ghost" :disabled="saving" @click="emit('cancel')">
        Cancelar
      </UButton>
      <UButton :loading="saving" @click="submit">
        Guardar
      </UButton>
    </div>
  </div>
</template>

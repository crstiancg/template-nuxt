<script setup lang="ts">
import { z } from 'zod'
import type { FormSubmitEvent } from '@nuxt/ui'

definePageMeta({ middleware: 'guest', layout: false })

const { fetch: refreshSession } = useUserSession()
const route = useRoute()

const schema = z.object({
  email: z.string().email('Ingresa un correo válido'),
  password: z.string().min(1, 'La contraseña es requerida')
})

type Schema = z.output<typeof schema>

const fields = [
  {
    name: 'email',
    type: 'email' as const,
    label: 'Correo electrónico',
    placeholder: 'tu@correo.com',
    required: true
  },
  {
    name: 'password',
    type: 'password' as const,
    label: 'Contraseña',
    placeholder: '••••••••',
    required: true
  }
]

const pending = ref(false)
const errorMessage = ref('')

async function onSubmit(event: FormSubmitEvent<Schema>) {
  errorMessage.value = ''
  pending.value = true

  try {
    await $fetch('/api/auth/login', { method: 'POST', body: event.data })
    await refreshSession()

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/dashboard'
    await navigateTo(redirect)
  } catch (error: any) {
    errorMessage.value = error?.data?.statusMessage ?? 'Credenciales inválidas'
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <div class="flex min-h-screen items-center justify-center bg-gray-50 p-4 dark:bg-gray-950">
    <UAuthForm
      :schema="schema"
      :fields="fields"
      title="Iniciar sesión"
      description="Panel administrativo — EPITA UNAP"
      icon="i-lucide-lock"
      :submit="{ label: 'Ingresar', loading: pending }"
      class="w-full max-w-sm"
      @submit="onSubmit"
    >
      <template v-if="errorMessage" #validation>
        <UAlert
          color="error"
          variant="subtle"
          :title="errorMessage"
          icon="i-lucide-circle-alert"
        />
      </template>
    </UAuthForm>
  </div>
</template>

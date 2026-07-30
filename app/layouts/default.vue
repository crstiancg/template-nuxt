<script setup lang="ts">
const { loggedIn, user, clear } = useUserSession()

async function logout() {
  await clear()
  await navigateTo('/login')
}
</script>

<template>
  <div>
    <header class="flex items-center justify-between border-b border-gray-200 px-6 py-3 dark:border-gray-800">
      <NuxtLink to="/" class="font-semibold">
        EPITA UNAP
      </NuxtLink>

      <div class="flex items-center gap-3">
        <template v-if="loggedIn">
          <span class="text-sm text-gray-500">{{ user?.email }}</span>
          <UButton to="/dashboard" size="sm" variant="ghost">
            Panel
          </UButton>
          <UButton size="sm" color="neutral" variant="soft" icon="i-lucide-log-out" @click="logout">
            Salir
          </UButton>
        </template>
        <UButton v-else to="/login" size="sm">
          Iniciar sesión
        </UButton>
      </div>
    </header>

    <slot />
  </div>
</template>

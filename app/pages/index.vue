<script setup lang="ts">
const { loggedIn } = useUserSession()
</script>

<template>
  <div class="p-6">
    <h1 class="mb-2 text-2xl font-semibold">
      Hola Nuxt
    </h1>
    <p class="text-gray-500">
      Conectado al backend de EPITA UNAP (Laravel Passport).
    </p>
    <UButton class="mt-4" :to="loggedIn ? '/dashboard' : '/login'">
      {{ loggedIn ? 'Ir al panel' : 'Iniciar sesión' }}
    </UButton>
  </div>
</template>

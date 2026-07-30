// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  modules: [
    '@nuxt/ui',
    '@nuxt/image',
    '@nuxt/eslint',
    '@nuxt/test-utils',
    'nuxt-auth-utils'
  ],
  css: ['~/assets/css/main.css'],

  runtimeConfig: {
    backendUrl: 'http://page-epita-unap.test',
    oauthClientId: '',
    session: {
      maxAge: 60 * 60 * 24 * 30,
      cookie: {
        // Solo forzamos cookie HTTPS-only cuando el sitio realmente corre bajo TLS.
        secure: process.env.NODE_ENV === 'production'
      }
    }
  }
})
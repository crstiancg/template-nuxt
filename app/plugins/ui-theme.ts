export default defineNuxtPlugin(() => {
  const appConfig = useAppConfig()

  const primaryCookie = useCookie<string>('ui-color-primary', {
    default: () => appConfig.ui.colors.primary,
    maxAge: 60 * 60 * 24 * 365
  })
  const neutralCookie = useCookie<string>('ui-color-neutral', {
    default: () => appConfig.ui.colors.neutral,
    maxAge: 60 * 60 * 24 * 365
  })

  appConfig.ui.colors.primary = primaryCookie.value
  appConfig.ui.colors.neutral = neutralCookie.value

  watch(() => appConfig.ui.colors.primary, (value) => {
    primaryCookie.value = value
  })
  watch(() => appConfig.ui.colors.neutral, (value) => {
    neutralCookie.value = value
  })
})

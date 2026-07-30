export default defineEventHandler(async (event) => {
  const body = await readBody<{ email?: string, password?: string }>(event)
  const email = body?.email?.trim()
  const password = body?.password

  if (!email || !password) {
    throw createError({ statusCode: 400, statusMessage: 'Correo y contraseña son requeridos' })
  }

  const tokens = await passportPasswordLogin(email, password).catch(() => {
    throw createError({ statusCode: 401, statusMessage: 'Credenciales inválidas' })
  })

  const me = await fetchBackendUser(tokens.access_token)

  await setUserSession(event, {
    user: {
      id: me.user.id,
      name: me.user.name ?? me.user.email,
      email: me.user.email
    },
    roles: me.roles ?? [],
    permissions: me.permissions ?? [],
    secure: {
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
      expiresAt: Date.now() + tokens.expires_in * 1000
    }
  })

  return { ok: true }
})

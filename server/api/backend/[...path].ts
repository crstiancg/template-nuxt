import type { H3Event } from 'h3'

const REFRESH_BUFFER_MS = 60_000

export default defineEventHandler(async (event) => {
  const session = await requireUserSession(event)
  const path = getRouterParam(event, 'path') ?? ''

  let accessToken = session.secure?.accessToken
  const refreshToken = session.secure?.refreshToken
  const expiresAt = session.secure?.expiresAt ?? 0

  if (!accessToken) {
    throw createError({ statusCode: 401, statusMessage: 'Sesión inválida' })
  }

  if (refreshToken && Date.now() >= expiresAt - REFRESH_BUFFER_MS) {
    accessToken = await refreshBackendSession(event, refreshToken)
  }

  try {
    return await forwardToBackend(event, path, accessToken)
  } catch (error: unknown) {
    if (getStatus(error) === 401 && refreshToken) {
      accessToken = await refreshBackendSession(event, refreshToken)
      return await forwardToBackend(event, path, accessToken)
    }

    throw normalizeBackendError(error)
  }
})

async function refreshBackendSession(event: H3Event, refreshToken: string): Promise<string> {
  try {
    const tokens = await passportRefreshToken(refreshToken)
    const session = await getUserSession(event)

    await replaceUserSession(event, {
      user: session.user!,
      roles: session.roles ?? [],
      permissions: session.permissions ?? [],
      secure: {
        accessToken: tokens.access_token,
        refreshToken: tokens.refresh_token,
        expiresAt: Date.now() + tokens.expires_in * 1000
      }
    })

    return tokens.access_token
  } catch {
    await clearUserSession(event)
    throw createError({ statusCode: 401, statusMessage: 'Sesión expirada' })
  }
}

async function forwardToBackend(event: H3Event, path: string, accessToken: string): Promise<unknown> {
  const config = useRuntimeConfig()
  const method = getMethod(event)
  const query = getQuery(event)
  const body = ['GET', 'HEAD'].includes(method) ? undefined : await readBody(event).catch(() => undefined)

  return await $fetch(`/api/${path}`, {
    baseURL: config.backendUrl,
    method,
    query,
    body,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  })
}

function getStatus(error: unknown): number | undefined {
  return (error as { statusCode?: number, response?: { status?: number } })?.statusCode
    ?? (error as { response?: { status?: number } })?.response?.status
}

function normalizeBackendError(error: unknown) {
  const status = getStatus(error) ?? 502
  const data = (error as { data?: unknown })?.data
  const message = (data as { message?: string })?.message ?? (error as Error)?.message ?? 'Error del backend'

  return createError({ statusCode: status, statusMessage: message, data })
}

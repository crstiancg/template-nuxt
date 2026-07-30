interface PassportTokenResponse {
  token_type: string
  expires_in: number
  access_token: string
  refresh_token: string
}

export interface BackendUser {
  id: number
  name: string
  email: string
  [key: string]: unknown
}

interface MeResponse {
  user: BackendUser
  roles: string[]
  permissions: string[]
}

async function exchangeToken(grantParams: Record<string, string>) {
  const config = useRuntimeConfig()

  return await $fetch<PassportTokenResponse>('/oauth/token', {
    baseURL: config.backendUrl,
    method: 'POST',
    body: new URLSearchParams({
      ...grantParams,
      client_id: config.oauthClientId,
      scope: ''
    }).toString(),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Accept: 'application/json'
    }
  })
}

/** POST /oauth/token, grant_type=password (Passport password grant, cliente público). */
export function passportPasswordLogin(email: string, password: string) {
  return exchangeToken({ grant_type: 'password', username: email, password })
}

/** POST /oauth/token, grant_type=refresh_token. */
export function passportRefreshToken(refreshToken: string) {
  return exchangeToken({ grant_type: 'refresh_token', refresh_token: refreshToken })
}

/** GET /api/user — usuario autenticado + roles + permisos (spatie/laravel-permission). */
export async function fetchBackendUser(accessToken: string) {
  const config = useRuntimeConfig()

  return await $fetch<MeResponse>('/api/user', {
    baseURL: config.backendUrl,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json'
    }
  })
}

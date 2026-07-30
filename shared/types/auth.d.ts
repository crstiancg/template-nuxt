declare module '#auth-utils' {
  interface User {
    id: number
    name: string
    email: string
  }

  interface UserSession {
    roles: string[]
    permissions: string[]
  }

  interface SecureSessionData {
    accessToken: string
    refreshToken: string
    expiresAt: number
  }
}

export {}

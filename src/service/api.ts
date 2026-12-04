import axios, { type AxiosError, type InternalAxiosRequestConfig } from "axios"
import type { Tokens } from "@/Types"

/** URL de l'API Django (dossier inscription-univ). */
export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8000"

export const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true,
})

const ACCESS_TOKEN_KEY = "gs_access_token"
const REFRESH_TOKEN_KEY = "gs_refresh_token"
const USER_KEY = "gs_user"

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY)
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY)
}

export function getStoredUser(): string | null {
  return localStorage.getItem(USER_KEY)
}

export function setTokens(tokens: Tokens): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, tokens.access)
  localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refresh)
}

export function setUser(userJson: string): void {
  localStorage.setItem(USER_KEY, userJson)
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY)
  localStorage.removeItem(REFRESH_TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

/** Callback appelé par l'intercepteur de réponse quand l'authentification échoue définitivement. */
let onAuthFailure: (() => void) | null = null
export function onAuthStateFailure(callback: () => void): void {
  onAuthFailure = callback
}

/* ------------------------------------------------------------------ */
/* Requête : injecte le access token                                  */
/* ------------------------------------------------------------------ */
api.interceptors.request.use((config) => {
  const token = getAccessToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

/* ------------------------------------------------------------------ */
/* Réponse : rafraîchit le token en cas de 401, sinon déconnecte      */
/* ------------------------------------------------------------------ */
let refreshPromise: Promise<string | null> | null = null

async function refreshAccessToken(): Promise<string | null> {
  const refresh = getRefreshToken()
  if (!refresh) return null
  try {
    const { data } = await axios.post<{ access: string; refresh?: string }>(
      `${API_URL}/account/auth/jwt/refresh/`,
      { refresh }
    )
    if (data.access) {
      setTokens({ access: data.access, refresh: data.refresh ?? refresh })
      return data.access
    }
    return null
  } catch {
    return null
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true

      if (!refreshPromise) {
        refreshPromise = refreshAccessToken().finally(() => {
          refreshPromise = null
        })
      }
      const newAccess = await refreshPromise

      if (newAccess) {
        originalRequest.headers.Authorization = `Bearer ${newAccess}`
        return api(originalRequest)
      }

      // Refresh impossible : la session n'est plus valide.
      clearTokens()
      if (onAuthFailure) {
        onAuthFailure()
      }
    }

    return Promise.reject(error)
  }
)

export default api

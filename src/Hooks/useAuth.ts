import {
  useMutation,
  useQuery,
  type UseMutationOptions,
  type UseQueryOptions,
} from "@tanstack/react-query"
import { api, clearTokens, setTokens, setUser } from "@/service/api"
import type {
  LoginRequest,
  RegisterRequest,
  AuthResponse,
  Utilisateur,
} from "@/Types"

const AUTH_BASE = "/account/auth"

/* ------------------------------------------------------------------ */
/* Connexion email / mot de passe                                     */
/* POST /account/auth/jwt/create/                                     */
/* ------------------------------------------------------------------ */
export function useLogin(
  options?: UseMutationOptions<AuthResponse, Error, LoginRequest>
) {
  return useMutation({
    mutationFn: async (data: LoginRequest) => {
      const { data: res } = await api.post<AuthResponse>(
        `${AUTH_BASE}/jwt/create/`,
        data
      )
      return res
    },
    ...options,
  })
}

/* ------------------------------------------------------------------ */
/* Inscription                                                        */
/* POST /account/auth/users/                                          */
/* ------------------------------------------------------------------ */
export function useRegister(
  options?: UseMutationOptions<Utilisateur, Error, RegisterRequest>
) {
  return useMutation({
    mutationFn: async (data: RegisterRequest) => {
      const { data: res } = await api.post<Utilisateur>(
        `${AUTH_BASE}/users/`,
        data
      )
      return res
    },
    ...options,
  })
}

/* ------------------------------------------------------------------ */
/* Authentification Google                                            */
/* POST /account/auth/o/google-oauth2/?code=&state=                   */
/* ------------------------------------------------------------------ */
export function useGoogleAuth(
  options?: UseMutationOptions<
    { access: string; refresh: string; user: Utilisateur },
    Error,
    { code: string; state: string; redirect_uri?: string }
  >
) {
  return useMutation({
    mutationFn: async ({ code, state, redirect_uri }) => {
      const { data } = await api.post<{
        access: string
        refresh: string
        user: Utilisateur
      }>(`${AUTH_BASE}/o/google-oauth2/`, {
        code,
        state,
        ...(redirect_uri ? { redirect_uri } : {}),
      })
      return data
    },
    ...options,
  })
}

/* ------------------------------------------------------------------ */
/* Rafraîchissement du access token                                   */
/* POST /account/auth/jwt/refresh/                                    */
/* ------------------------------------------------------------------ */
export function useRefresh() {
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post<{ access: string; refresh?: string }>(
        `${AUTH_BASE}/jwt/refresh/`,
        { refresh: localStorage.getItem("gs_refresh_token") ?? "" }
      )
      return data
    },
  })
}

/* ------------------------------------------------------------------ */
/* Profil de l'utilisateur connecté                                   */
/* GET /account/auth/users/me/                                        */
/* ------------------------------------------------------------------ */
export function useProfil(
  options?: Omit<
    UseQueryOptions<Utilisateur, Error>,
    "queryFn" | "queryKey"
  >
) {
  return useQuery({
    queryKey: ["profil"],
    queryFn: async () => {
      const { data } = await api.get<Utilisateur>(`${AUTH_BASE}/users/me/`)
      return data
    },
    enabled: !!localStorage.getItem("gs_access_token"),
    ...options,
  })
}

/* ------------------------------------------------------------------ */
/* Helpers de persistance (tokens + utilisateur)                      */
/* ------------------------------------------------------------------ */
export function persistAuth(data: {
  access: string
  refresh: string
  user?: Utilisateur
}): void {
  setTokens({ access: data.access, refresh: data.refresh })
  if (data.user) {
    const userWithDisplay = {
      ...data.user,
      nomComplet: `${data.user.prenom} ${data.user.nom}`.trim() || data.user.email,
    }
    setUser(JSON.stringify(userWithDisplay))
  }
}

export function clearAuth(): void {
  clearTokens()
}

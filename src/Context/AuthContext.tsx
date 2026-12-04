import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react"
import { useNavigate } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import { useLogin, useRegister, useGoogleAuth, useProfil, persistAuth, clearAuth } from "@/Hooks/useAuth"
import { onAuthStateFailure } from "@/service/api"
import type { Utilisateur, LoginRequest, RegisterRequest } from "@/Types"

interface AuthContextProps {
  user: Utilisateur | null
  tokens: { access: string; refresh: string } | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (data: LoginRequest) => Promise<void>
  register: (data: RegisterRequest) => Promise<void>
  googleLogin: (params: { code: string; state: string; redirect_uri?: string }) => Promise<void>
  logout: () => void
  refreshProfil: () => void
}

const AuthContext = createContext<AuthContextProps | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  const [user, setUser] = useState<Utilisateur | null>(null)
  const [tokens, setTokens] = useState<{ access: string; refresh: string } | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loginMut = useLogin()
  const registerMut = useRegister()
  const googleMut = useGoogleAuth()
  const profilQuery = useProfil()

  // Restaure la session au chargement
  useEffect(() => {
    const access = localStorage.getItem("gs_access_token")
    const refresh = localStorage.getItem("gs_refresh_token")
    const userJson = localStorage.getItem("gs_user")

    if (access && refresh) {
      setTokens({ access, refresh })
      if (userJson) {
        try {
          setUser(JSON.parse(userJson) as Utilisateur)
        } catch {
          setUser(null)
        }
      }
    }
    setIsLoading(false)
  }, [])

  // Mise à jour du profil quand les tokens changent
  useEffect(() => {
    if (tokens) {
      queryClient.invalidateQueries({ queryKey: ["profil"] })
      profilQuery.refetch()
    }
  }, [tokens, queryClient, profilQuery])

  // Mise à jour de l'utilisateur quand la requête profil aboutit
  useEffect(() => {
    if (profilQuery.data) {
      setUser(profilQuery.data)
    }
  }, [profilQuery.data])

  // Déconnexion automatique si le backend refuse le token (401 non récupérable)
  useEffect(() => {
    onAuthStateFailure(() => {
      clearAuth()
      setUser(null)
      setTokens(null)
      navigate("/login", { replace: true })
    })
  }, [navigate])

  const isAuthenticated = !!user && !!tokens

  const login = useCallback(
    async (data: LoginRequest) => {
      const res = await loginMut.mutateAsync(data)
      persistAuth({ access: res.access, refresh: res.refresh })
      setTokens({ access: res.access, refresh: res.refresh })
      await profilQuery.refetch()
      navigate("/user", { replace: true })
    },
    [loginMut, profilQuery, navigate]
  )

  const register = useCallback(
    async (data: RegisterRequest) => {
      await registerMut.mutateAsync(data)
      navigate("/login", { replace: true })
    },
    [registerMut, navigate]
  )

  const googleLogin = useCallback(
    async ({ code, state, redirect_uri }: { code: string; state: string; redirect_uri?: string }) => {
      const res = await googleMut.mutateAsync({ code, state, redirect_uri })
      persistAuth({ access: res.access, refresh: res.refresh, user: res.user })
      setTokens({ access: res.access, refresh: res.refresh })
      setUser(res.user)
      navigate("/user", { replace: true })
    },
    [googleMut, navigate]
  )

  const logout = useCallback(() => {
    clearAuth()
    setUser(null)
    setTokens(null)
    queryClient.clear()
    navigate("/login", { replace: true })
  }, [navigate, queryClient])

  const refreshProfil = useCallback(() => {
    void profilQuery.refetch()
  }, [profilQuery])

  const value = {
    user,
    tokens,
    isLoading,
    isAuthenticated,
    login,
    register,
    googleLogin,
    logout,
    refreshProfil,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth doit être utilisé à l'intérieur d'un AuthProvider")
  }
  return context
}

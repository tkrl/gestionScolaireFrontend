import { QueryClient, QueryClientProvider } from "@tanstack/react-query"
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
} from "react-router-dom"
import type { ReactNode } from "react"

import { AuthProvider, useAuth } from "@/Context/AuthContext"
import { ToastProvider } from "@/components/ui/toast"

import Index from "@/pages/Index"
import Login from "@/pages/User/Login"
import Register from "@/pages/User/Register"
import Profil from "@/pages/User/Profil"
import GoogleCallback from "@/pages/Auth/GoogleCallback"
import Erreur404 from "@/pages/Erreur404"

import "./App.css"
import CodeOtp from "./pages/User/CodeOtp";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      staleTime: 1000 * 60,
    },
  },
})

function RequireAuth({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useAuth()

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="text-sm">Chargement de la session…</span>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function AppRoutes() {
  return (
    <Routes>
      {/* <Route path="/" element={<Index />} /> */}
      <Route path="/" element={<CodeOtp />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route
        path="/auth/google/callback"
        element={<GoogleCallback />}
      />
      <Route
        path="/user"
        element={
          <RequireAuth>
            <Profil />
          </RequireAuth>
        }
      />
      <Route path="/PageNotFound" element={<Erreur404 />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <ToastProvider>
            <AppRoutes />
          </ToastProvider>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  )
}

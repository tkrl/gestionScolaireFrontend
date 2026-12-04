import { useEffect, useState } from "react"
import { useSearchParams, useNavigate } from "react-router-dom"
import { useAuth } from "@/Context/AuthContext"
import { useToast } from "@/components/ui/toast"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertCircle, Loader2 } from "lucide-react"

export default function GoogleCallback() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { googleLogin } = useAuth()
  const { toast } = useToast()
  const [loading, setLoading] = useState(true)

  const code = searchParams.get("code")
  const state = searchParams.get("state")
  const error = searchParams.get("error")

  useEffect(() => {
    // Si l'utilisateur est déjà authentifié (tokens en localStorage), rediriger
    // Cela évite la double exécution en mode StrictMode (React dev)
    if (localStorage.getItem("gs_access_token")) {
      navigate("/user", { replace: true })
      return
    }

    let cancelled = false

    ;(async () => {
      try {
        if (error) {
          toast({
            variant: "destructive",
            title: "Authentification Google annulée",
            description: error,
          })
          if (!cancelled) navigate("/login", { replace: true })
          return
        }

        if (!code || !state) {
          toast({
            variant: "destructive",
            title: "Réponse Google invalide",
            description: "Le code ou le state OAuth est manquant.",
          })
          if (!cancelled) navigate("/login", { replace: true })
          return
        }

        const redirectUri = localStorage.getItem("gs_google_redirect_uri")
        await googleLogin({ code, state, redirect_uri: redirectUri ?? undefined })
        // googleLogin navigue déjà vers /user en cas de succès
      } catch {
        // L'erreur est déjà affichée par le toast via l'intercepteur API
        if (!cancelled) navigate("/login", { replace: true })
      } finally {
        if (!cancelled) setLoading(false)
      }
    })()

    return () => {
      cancelled = true
    }
  }, [code, state, error, googleLogin, navigate, toast])

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-muted">
        <Card>
          <CardHeader>
            <CardTitle>Authentification Google…</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin" />
            <p className="text-sm">Redirection vers votre compte, veuillez patienter.</p>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <Card>
        <CardHeader>
          <CardTitle>Connexion en cours</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-3">
          <AlertCircle className="h-6 w-6 text-muted-foreground" />
          <p className="text-sm">Veuillez patienter, vous allez être redirigé.</p>
        </CardContent>
      </Card>
    </div>
  )
}

import { useEffect } from "react"
import { Link, useNavigate } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { useAuth } from "@/Context/AuthContext"
import { useToast } from "@/components/ui/toast"
import { User, Mail, ShieldAlert, LogOut, Clock } from "lucide-react"

export default function Profil() {
  const { user, isLoading, isAuthenticated, logout, refreshProfil } = useAuth()
  const navigate = useNavigate()
  const { toast } = useToast()

  useEffect(() => {
    if (!isAuthenticated) {
      navigate("/login", { replace: true })
    }
  }, [isAuthenticated, navigate])

  useEffect(() => {
    void refreshProfil()
  }, [refreshProfil])

  if (isLoading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 animate-spin" />
          <span className="text-sm">Chargement du profil…</span>
        </div>
      </div>
    )
  }

  const initials = `${user.prenom?.[0] ?? ""}${user.nom?.[0] ?? ""}`
    .toUpperCase()
    .padEnd(2, "?")

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-muted px-4">
      <div className="w-full max-w-md space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Mon profil</CardTitle>
            <CardDescription>
              Vos informations de compte enregistrées à l'inscription.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="flex items-center gap-4">
              <div className="flex shrink-0 items-center justify-center w-12 h-12 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                {initials}
              </div>
              <div>
                <p className="font-semibold">{user.prenom} {user.nom}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <div className="grid gap-2 p-3 bg-muted rounded-lg text-sm">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 muted" />
                <span className="font-medium">Utilisateur</span>
                <span className="ml-auto text-muted-foreground">#{user.id.slice(0, 8)}</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-4 w-4 muted" />
                <span className="font-medium">Rôle</span>
                <span className="ml-auto capitalize text-muted-foreground">
                  {user.role.toLowerCase()}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="h-4 w-4 muted" />
                <span className="font-medium">Statut</span>
                <span className="ml-auto">
                  {user.is_active ? (
                    <span className="text-foreground">Actif</span>
                  ) : (
                    <span className="text-destructive">Inactif</span>
                  )}
                </span>
              </div>
              {user.a2fa_active && (
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-4 w-4 muted" />
                  <span className="font-medium">Double authentification</span>
                  <span className="ml-auto text-foreground">Activée</span>
                </div>
              )}
              {user.fournisseur_oauth && (
                <div className="flex items-center gap-2">
                  <span className="h-4 w-4 muted">🔐</span>
                  <span className="font-medium">Connexion sociale</span>
                  <span className="ml-auto text-muted-foreground capitalize">
                    {user.fournisseur_oauth}
                  </span>
                </div>
              )}
            </div>
          </CardContent>
          <CardFooter>
            <Button
              variant="destructive"
              onClick={() => {
                logout()
                toast({ title: "Déconnecté", description: "À bientôt !" })
              }}
              className="w-full"
            >
              <LogOut className="mr-2 h-4 w-4" />
              Déconnexion
            </Button>
          </CardFooter>
        </Card>

        <div className="flex justify-center">
          <Link to="/" className="text-sm text-muted-foreground hover:underline">
            Retour à l'accueil
          </Link>
        </div>
      </div>
    </div>
  )
}

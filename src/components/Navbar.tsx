import { Link } from "react-router-dom"
import { useAuth } from "@/Context/AuthContext"
import { Button } from "@/components/ui/button"
import { useToast } from "@/components/ui/toast"
import { Mail, User, ShieldAlert, LogOut } from "lucide-react"

export default function Navbar() {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const { toast } = useToast()

  if (isLoading) return null

  return (
    <nav className="sticky top-0 z-40 border-b border-input bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3">
        <Link to="/" className="flex items-center gap-2">
          <ShieldAlert className="h-5 w-5" />
          <span className="font-semibold tracking-tight">GestionScolaire</span>
        </Link>

        <div className="flex items-center gap-2">
          {!isAuthenticated ? (
            <>
              <Link to="/login">
                <Button variant="outline" size="sm">Se connecter</Button>
              </Link>
              <Link to="/register">
                <Button size="sm">Créer un compte</Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/user">
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Mon profil</span>
                </Button>
              </Link>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => {
                  logout()
                  toast({ title: "Déconnexion", description: "À bientôt !" })
                }}
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </>
          )}
        </div>
      </div>

      {isAuthenticated && user ? (
        <div className="border-y border-input bg-muted px-6 py-3 text-sm">
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 muted" />
            <span className="font-medium">{user.email}</span>
            <span className="px-2 py-0.5 rounded-full border border-input text-[0.75rem] uppercase tracking-wider">
              {user.role}
            </span>
            {user.fournisseur_oauth && (
              <span className="flex items-center gap-1 text-[0.75rem] text-muted-foreground">
                🔐 {user.fournisseur_oauth}
              </span>
            )}
          </div>
        </div>
      ) : null}
    </nav>
  )
}

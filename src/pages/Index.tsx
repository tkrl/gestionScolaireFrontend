import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { ShieldAlert, UserPlus, Mail, Lock, Send, ArrowRight } from "lucide-react"
import Navbar from "@/components/Navbar";

export default function Index() {
  return (
    
  <>
  <Navbar />
      <div className="min-h-screen flex flex-col">
      <section className="relative flex items-center justify-center overflow-hidden px-4 py-12">
        <div className="relative z-10 max-w-5xl w-full flex flex-col lg:flex-row items-center gap-8">
          <div className="flex flex-col gap-6">
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
              Bienvenue sur <span className="text-primary">GestionScolaire</span>
            </h1>
            <p className="text-lg text-muted-foreground max-w-md">
              Simplifiez l'inscription et la gestion de vos dossiers élèves en
              quelques clics.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link to="/login">
                <Button size="lg" className="w-full sm:w-auto">
                  Se connecter
                </Button>
              </Link>
              <Link to="/register">
                <Button variant="outline" size="lg" className="w-full sm:w-auto">
                  Créer un compte
                </Button>
              </Link>
            </div>
          </div>
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>S'authentifier</CardTitle>
              <CardDescription>
                Connexion par email/mot de passe ou avec Google.
              </CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="flex items-center gap-3 text-sm">
                <Mail className="h-4 w-4" />
                <span>Compte email + mot de passe</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Lock className="h-4 w-4" />
                <span>Jeton JWT (access / refresh)</span>
              </div>
              <div className="flex items-center gap-3 text-sm">
                <Send className="h-4 w-4" />
                <span>OAuth2 Google</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="border-y border-input bg-muted py-12 px-4">
        <h2 className="text-center text-2xl font-semibold mb-10">Fonctionnalités</h2>
        <div className="grid gap-6 md:grid-cols-3 max-w-6xl mx-auto px-4">
          <FeatureCard
            icon={<UserPlus className="h-5 w-5" />}
            title="Inscription"
            description="Créez votre compte avec votre email, nom et prénom."
          />
          <FeatureCard
            icon={<Lock className="h-5 w-5" />}
            title="Connexion"
            description="Authentification sécurisée avec tokens JWT."
          />
          <FeatureCard
            icon={<ShieldAlert className="h-5 w-5" />}
            title="Google OAuth2"
            description="Connexion rapide avec votre compte Google."
          />
        </div>
      </section>
    </div>
  </>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card>
      <CardHeader className="space-y-2">
        <div className="rounded-lg bg-primary/10 p-3">{icon}</div>
        <CardTitle className="text-lg">{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardFooter>
        <ArrowRight className="h-4 w-4 text-muted-foreground" />
      </CardFooter>
    </Card>
  )
}

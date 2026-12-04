import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { zodResolver } from "@hookform/resolvers/zod"
import { Lock, Mail, Sparkles, Shield, AlertTriangle, Clock, ArrowRight, Loader2 } from "lucide-react"
import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { Link, useNavigate } from "react-router-dom"
import { z } from "zod"
import { useAuth } from "@/Context/AuthContext"
import { useToast } from "@/components/ui/toast"

const loginSchema = z.object({
  email: z.string().email("Adresse email invalide."),
  password: z.string().min(4, "Le mot de passe doit avoir au moins 4 caractères."),
})
type LoginForm = z.infer<typeof loginSchema>

const GOOGLE_REDIRECT_URI = "http://localhost:5173/auth/google/callback"

export default function Login() {
  const navigate = useNavigate()
  const { login, isAuthenticated } = useAuth()
  const { toast } = useToast()
  const [isVisible, setIsVisible] = useState(false)
  const [isGooglePending, setIsGooglePending] = useState(false)

  const form = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  })

  useEffect(() => {
    setIsVisible(true)
    if (isAuthenticated) {
      navigate("/user", { replace: true })
    }
  }, [isAuthenticated, navigate])

  const features = [
    { icon: Shield, text: "Sécurité renforcée", color: "text-blue-400" },
    { icon: AlertTriangle, text: "Inscription simplifiée", color: "text-orange-400" },
    { icon: Clock, text: "Suivi en temps réel", color: "text-green-400" },
  ]

  const onSubmit = async (values: LoginForm) => {
    try {
      await login(values)
    } catch (error: any) {
      const message =
        error?.response?.data?.detail ||
        error?.response?.data?.email?.[0] ||
        "Identifiants incorrects. Veuillez réessayer."
      toast({
        variant: "destructive",
        title: "Connexion échouée",
        description: message,
      })
    }
  }

  const handleGoogleLogin = () => {
    setIsGooglePending(true)
    try {
      const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
      const scope = encodeURIComponent(
        "openid https://www.googleapis.com/auth/userinfo.email https://www.googleapis.com/auth/userinfo.profile"
      )
      const state = Math.random().toString(36).slice(2)
      localStorage.setItem("gs_google_state", state)
      localStorage.setItem("gs_google_redirect_uri", GOOGLE_REDIRECT_URI)
      const authUrl =
        "https://accounts.google.com/o/oauth2/v2/auth" +
        `?client_id=${encodeURIComponent(clientId ?? "")}` +
        `&redirect_uri=${encodeURIComponent(GOOGLE_REDIRECT_URI)}` +
        `&response_type=code` +
        `&scope=${scope}` +
        `&state=${encodeURIComponent(state)}` +
        `&access_type=offline` +
        `&prompt=consent`
      window.location.href = authUrl
    } catch {
      toast({
        variant: "destructive",
        title: "Google OAuth",
        description: "Impossible de lancer l'authentification Google.",
      })
    } finally {
      setIsGooglePending(false)
    }
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-zinc-900 dark:via-zinc-900 dark:to-zinc-800">
      <div className="container relative min-h-screen flex-col items-center justify-center grid lg:max-w-none lg:grid-cols-2 lg:px-0">
        {/* Left Side - Branding */}
        <div
          className={`relative hidden h-full flex-col bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 p-10 text-white lg:flex transition-all duration-700 transform ${
            isVisible ? "translate-x-0 opacity-100" : "-translate-x-10 opacity-0"
          }`}
        >
          <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />

          <div className="relative z-20 flex items-center text-lg font-medium">
            <div className="relative">
              <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-50 animate-pulse" />
              <img src="/logo.svg" alt="Logo" className="relative h-10 w-10 mr-3" />
            </div>
            <span onClick={ () => navigate("/")} className="text-xl cursor-pointer font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              GestionScolaire
            </span>
          </div>

          <div className="relative z-20 mt-auto space-y-8">
            <div className="grid grid-cols-3 gap-4 mb-8">
              {[
                { label: "Élèves inscrits", value: "98%", delay: 0 },
                { label: "Temps moyen", value: "< 2h", delay: 100 },
                { label: "Satisfaction", value: "4.8/5", delay: 200 },
              ].map((stat, index) => (
                <div
                  key={index}
                  className="text-center animate-slide-up"
                  style={{ animationDelay: `${stat.delay}ms` }}
                >
                  <div className="text-2xl font-bold text-white">{stat.value}</div>
                  <div className="text-xs text-gray-400">{stat.label}</div>
                </div>
              ))}
            </div>

            <blockquote className="space-y-4 border-l-4 border-blue-500 pl-6">
              <p className="text-lg leading-relaxed">
                &ldquo;Une plateforme intuitive qui simplifie l&apos;inscription et la gestion scolaire. La réactivité et la traçabilité sont désormais exemplaires.&rdquo;
              </p>
              <footer className="flex items-center gap-3 text-sm">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                  <Sparkles className="h-4 w-4" />
                </div>
                <div>
                  <div className="font-semibold">Sophie Martin</div>
                  <div className="text-gray-400">Directrice Technique</div>
                </div>
              </footer>
            </blockquote>

            <div className="flex gap-4 pt-6 border-t border-white/10">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 text-sm text-gray-300">
                  <feature.icon className={`h-4 w-4 ${feature.color}`} />
                  <span>{feature.text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div
          className={`flex items-center justify-center p-8 transition-all duration-700 transform ${
            isVisible ? "translate-x-0 opacity-100" : "translate-x-10 opacity-0"
          }`}
        >
          <div className="mx-auto w-full max-w-[400px] space-y-8">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg mb-4">
                <Lock className="h-8 w-8 text-white" />
              </div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-400 bg-clip-text text-transparent">
                Connexion
              </h1>
              <p className="text-gray-500 dark:text-gray-400">
                Connectez-vous à votre compte GestionScolaire
              </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-5">
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Adresse email
                </label>
                <div className="relative group">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="nom@ecole.com"
                    className="pl-10 h-11 bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                    {...form.register("email")}
                  />
                </div>
                {form.formState.errors.email && (
                  <p className="text-xs text-destructive">{form.formState.errors.email.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label htmlFor="password" className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    Mot de passe
                  </label>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="pl-10 h-11 bg-white dark:bg-zinc-800 border-gray-200 dark:border-zinc-700 focus:border-blue-500 focus:ring-blue-500 transition-all duration-200"
                    {...form.register("password")}
                  />
                </div>
                {form.formState.errors.password && (
                  <p className="text-xs text-destructive">{form.formState.errors.password.message}</p>
                )}
              </div>

              <Button
                type="submit"
                className="w-full h-11 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-medium rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] shadow-lg hover:shadow-xl"
                disabled={form.formState.isSubmitting}
              >
                {form.formState.isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Connexion en cours...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    Se connecter
                    <ArrowRight className="h-4 w-4" />
                  </div>
                )}
              </Button>
            </form>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs">
                <span className="bg-background px-2 text-muted-foreground">Ou continuer avec</span>
              </div>
            </div>

            <Button
              type="button"
              variant="outline"
              className="w-full h-11"
              onClick={handleGoogleLogin}
              disabled={isGooglePending}
            >
              {isGooglePending ? (
                <div className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Redirection...
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4" viewBox="0 0 24 24">
                    <path
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                      fill="#4285F4"
                    />
                    <path
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      fill="#34A853"
                    />
                    <path
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      fill="#FBBC05"
                    />
                    <path
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      fill="#EA4335"
                    />
                  </svg>
                  Continuer avec Google
                </div>
              )}
            </Button>

            <div className="text-center">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Pas encore de compte ?{" "}
                <Link to="/register" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 font-medium transition-colors">
                  Créer un compte
                </Link>
              </p>
            </div>

            <div className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                En vous connectant, vous acceptez nos{" "}
                <a href="#" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 underline-offset-2 hover:underline">
                  conditions d&apos;utilisation
                </a>{" "}
                et notre{" "}
                <a href="#" className="text-blue-600 hover:text-blue-700 dark:text-blue-400 underline-offset-2 hover:underline">
                  politique de confidentialité
                </a>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* <style>{`
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-slide-up {
          animation: slide-up 0.5s ease-out forwards;
          opacity: 0;
        }
      `}</style> */}
    </div>
  )
}

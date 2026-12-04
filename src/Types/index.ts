/**
 * Types du domaine d'authentification.
 * Ils calquent le modèle Utilisateur et les points d'entrée de l'API Django
 * du dossier inscription-univ (apps.accounts, djoser).
 *
 * Endpoints backend (montés sous /account/auth/):
 *   POST /users/              -> inscription (email, password, re_password, nom, prenom)
 *   POST /jwt/create/         -> connexion email/mot de passe (access, refresh)
 *   POST /jwt/refresh/        -> rafraîchissement du access token
 *   GET  /users/me/           -> profil de l'utilisateur connecté
 *   GET /POST /o/google-oauth2/ -> authentification Google (code/state OAuth2)
 */

export type Role = "PARENT" | "SECRETARIAT" | "CAISSE" | "ADMINISTRATEUR"

export interface Utilisateur {
  id: string
  email: string
  nom: string
  prenom: string
  role: Role
  is_active: boolean
  a2fa_active: boolean
  telephone?: string | null
  fournisseur_oauth?: string | null
  /** Nom complet pratique pour l'affichage */
  nomComplet?: string
}

export interface LoginRequest {
  email: string
  password: string
}

export interface RegisterRequest {
  email: string
  password: string
  re_password: string
  nom: string
  prenom: string
}

export interface AuthResponse {
  access: string
  refresh: string
}

export interface GoogleAuthResponse extends AuthResponse {
  user: Utilisateur
}

export interface Tokens {
  access: string
  refresh: string
}

export interface GoogleCallbackParams {
  code: string | null
  state: string | null
  error: string | null
}

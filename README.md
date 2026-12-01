# Frontend — GestionScolaire

Application web du projet **GestionScolaire**, dédiée à l'authentification et à la gestion des dossiers scolaires.
Elle communique avec le backend Django `inscription-univ` (API REST) via Axios.

## Sommaire

- [Stack technique](#stack-technique)
- [Prérequis](#prérequis)
- [Installation](#installation)
- [Configuration](#configuration)
- [Lancement](#lancement)
- [Structure du projet](#structure-du-projet)
- [Fonctionnalités](#fonctionnalités)
- [Routes](#routes)
- [Authentification](#authentification)
- [Scripts disponibles](#scripts-disponibles)

## Stack technique

- **React 19** + **TypeScript**
- **Vite 8** (bundler / dev server)
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **shadcn/ui** + composants Radix / Base UI
- **React Router v7**
- **TanStack Query v5** (cache et requêtes serveur)
- **Axios** (intercepteurs JWT, refresh automatique)
- **React Hook Form** + **Zod** (validation des formulaires)
- **lucide-react** (icônes)
- **@fontsource-variable/geist** (police)

## Prérequis

- **Node.js** (version récente, compatible Vite 8)
- **npm**
- Le **backend Django** (`inscription-univ`) lancé sur `http://localhost:8000`
  (voir `../inscription-univ/README.md`)

## Installation

```bash
cd frontend
npm install
```

## Configuration

Copier le fichier d'exemple et renseigner les variables :

```bash
cp .env.example .env
```

Variables attendues dans `frontend/.env` :

| Variable | Description | Exemple |
|----------|-------------|---------|
| `VITE_API_URL` | URL de l'API Django | `http://localhost:8000` |
| `VITE_GOOGLE_CLIENT_ID` | Client ID Google OAuth2 (console Google Cloud) | `xxxx.apps.googleusercontent.com` |

> **Note Google Cloud Console** : ajouter `http://localhost:5173/auth/google/callback`
> aux URIs de redirection autorisés du client OAuth2.

## Lancement

```bash
cd frontend
npm run dev          # serveur de dev → http://localhost:5173
npm run build        # build de production (tsc + vite build)
npm run preview      # prévisualisation du build
npm run lint         # vérification ESLint
```

## Structure du projet

```
frontend/
├── public/                  # assets statiques
├── src/
│   ├── Types/index.ts       # types TypeScript calqués sur le backend
│   ├── service/api.ts       # instance Axios (baseURL, Bearer, refresh 401, withCredentials)
│   ├── Context/AuthContext.tsx  # état d'auth (tokens + utilisateur persistés)
│   ├── Hooks/useAuth.ts     # mutations/queries TanStack Query (login, register, google, profil)
│   ├── components/
│   │   ├── Navbar.tsx
│   │   └── ui/*             # shadcn/ui (button, input, label, card, toast, …)
│   ├── pages/
│   │   ├── Index.tsx
│   │   ├── User/Login.tsx
│   │   ├── User/Register.tsx
│   │   ├── User/Profil.tsx
│   │   ├── Auth/GoogleCallback.tsx
│   │   └── Erreur404.tsx
│   ├── App.tsx              # React Router v7 + routes protégées
│   └── main.tsx
├── .env / .env.example
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Fonctionnalités

- **Accueil** : présentation de la plateforme GestionScolaire.
- **Connexion** : formulaire email / mot de passe, gestion des erreurs.
- **Inscription** : création de compte (nom, prénom, email, mot de passe + confirmation).
- **Authentification Google (OAuth2)** : redirection vers Google, callback et échange du code contre des JWT.
- **Profil protégé** : affichage des informations du compte connecté (rôle, statut, OAuth).
- **Déconnexion** et **refresh automatique** du token d'accès en cas de 401.
- **Route protégée** `/user` via `RequireAuth`.
- **Toasts** pour les retours utilisateur.

## Routes

| Route | Description | Accès |
|-------|-------------|-------|
| `/` | Page d'accueil | Public |
| `/login` | Connexion (email + Google) | Public |
| `/register` | Inscription (email + Google) | Public |
| `/auth/google/callback` | Callback OAuth2 Google | Public |
| `/user` | Profil utilisateur | Protégé |
| `/PageNotFound` | Page 404 | Public |
| `*` | Redirection vers `/` | — |

## Authentification

L'API backend est montée sous `/account/auth/`. Flux supportés :

1. **Connexion classique** : `POST /account/auth/jwt/create/` → `{ access, refresh }`,
   tokens stockés dans `localStorage`, profil rechargé via TanStack Query, redirection vers `/user`.
2. **Inscription** : `POST /account/auth/users/` (avec `re_password` requis par Djoser)
   → redirection vers la connexion.
3. **Google OAuth2** :
   - le frontend construit l'URL d'autorisation Google et redirige l'utilisateur ;
   - Google redirige vers `/auth/google/callback?code=&state=` ;
   - le frontend fait `POST /account/auth/o/google-oauth2/` avec `code`, `state`, `redirect_uri` ;
   - le backend échange le code avec Google, crée/récupère l'utilisateur, génère les JWT ;
   - redirection vers `/user`.
4. **Sécurité** : l'intercepteur Axios attache le `Bearer access` à chaque requête ;
   en cas de 401, refresh automatique via `/jwt/refresh/` et déconnexion en cas d'échec.
   La route `/user` est protégée par `RequireAuth`.

Tokens persistés sous les clés `gs_access_token`, `gs_refresh_token`, `gs_user`.

## Scripts disponibles

| Script | Description |
|--------|-------------|
| `npm run dev` | Serveur de développement Vite |
| `npm run build` | Compilation TypeScript + build de production |
| `npm run preview` | Prévisualisation du build |
| `npm run lint` | Analyse ESLint |

## Liens utiles

- Backend associé : `../inscription-univ`
- README général du projet : `../README.md`

# ISTA Hub — Plateforme de Gestion Académique

**ISTA Hub** est une plateforme web moderne de gestion académique destinée aux Instituts Spécialisés de Technologie Appliquée (ISTA) relevant de l'OFPPT. Elle centralise la gestion des stagiaires, formateurs, clubs, événements, emplois du temps, notes, présences et ressources pédagogiques.

## Fonctionnalités

### Gestion des Utilisateurs
- Inscription avec validation côté serveur (centres et filières autorisés)
- Profils avec rôles : Stagiaire, Formateur, Administrateur
- Tableau de bord adapté à chaque rôle
- Gestion des comptes (suspension, promotion)

### Clubs & Événements
- Création et gestion des clubs
- Inscription aux clubs avec suivi des membres
- Calendrier des événements avec catégories
- Système d'inscription aux événements

### Académique
- Emploi du temps interactif avec filtres
- Saisie et consultation des notes (CC1, CC2, Examen)
- Calcul automatique des moyennes
- Statistiques de présence

### Portail
- Médiathèque de ressources pédagogiques
- Opportunités (stages, bourses, emplois)
- Centre de notifications en temps réel
- Profil étudiant enrichi (notes, présence, clubs)

### Avancées (v2)
- **Recherche Globale** : Palette de commandes (Ctrl+K) avec recherche multi-entités
- **Calendrier Intelligent** : Vues mois/semaine/jour/liste unifiées
- **Insights Admin** : Métriques et visualisations de la plateforme
- **Dashboard Analytique** : Tendances de présence, distribution des notes
- **Système d'Export** : Export CSV, impressions

## Stack Technique

| Technologie | Version | Utilisation |
|---|---|---|
| **Next.js** | 16.2.7 | Framework full-stack avec App Router |
| **React** | 19.2.4 | Bibliothèque UI |
| **TypeScript** | 5.x | Typage strict |
| **Supabase** | ^2.108.0 | Backend BaaS (Auth, DB, Realtime) |
| **Tailwind CSS** | v4 | Styles utilitaires |
| **Framer Motion** | 12.40.0 | Animations |
| **Recharts** | 3.8.1 | Graphiques |
| **Lucide React** | 1.17.0 | Icones |
| **React Hook Form** | 7.78.0 | Formulaires |
| **Zod** | 4.4.3 | Validation |
| **React Query** | 5.101.0 | Gestion d'état serveur |
| **date-fns** | 4.4.0 | Manipulation de dates |
| **Sonner** | 2.0.7 | Toasts |

## Architecture

```
src/
├── app/                    # Next.js App Router (26 routes)
│   ├── (auth)/             # Pages publiques (login, register)
│   ├── api/                # API routes (grades, schedules, users, register)
│   ├── calendar/           # Calendrier intelligent
│   ├── dashboard/          # Tableau de bord analytique
│   ├── insights/           # Insights administrateur
│   ├── profile/            # Profil enrichi
│   └── ...                 # 20 autres routes
├── components/
│   ├── layout/             # DashboardShell, Navbar, Sidebar
│   ├── providers/          # AuthProvider, ThemeProvider, QueryProvider
│   └── ui/                 # 30 composants UI réutilisables
├── lib/
│   ├── supabase/           # Clients Supabase (server, client, types)
│   ├── logger.ts           # Logger centralisé
│   ├── export.ts           # Utilitaires d'export
│   └── utils.ts            # Fonctions utilitaires
├── services/               # 11 services métier
├── proxy.ts                # Middleware (Next.js 16)
└── data/                   # Données statiques
```

## Prérequis

- Node.js ≥ 20
- Compte Supabase (gratuit)
- npm ou yarn

## Installation

```bash
# Cloner le dépôt
git clone <url-du-repo>
cd ista-hub

# Installer les dépendances
npm install

# Configurer les variables d'environnement
cp .env.example .env
# Éditer .env avec vos clés Supabase

# Lancer en développement
npm run dev
```

## Variables d'Environnement

```env
# Supabase (publique — sans risque côté client)
NEXT_PUBLIC_SUPABASE_URL="https://<project>.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="<anon-key>"

# Niveau de log (optionnel, défaut: 'warn' en prod, 'debug' en dev)
NEXT_PUBLIC_LOG_LEVEL="warn"
```

## Scripts

| Commande | Description |
|---|---|
| `npm run dev` | Serveur de développement (Webpack) |
| `npm run build` | Build de production |
| `npm start` | Serveur de production |
| `npm run lint` | ESLint |
| `npx tsc --noEmit` | Vérification TypeScript |
| `npx vitest run` | Tests unitaires |

## Déploiement

### Vercel (recommandé)

```bash
# Installer Vercel CLI
npm i -g vercel

# Déployer
vercel --prod
```

**Variables d'environnement à configurer sur Vercel :**
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Docker (alternative)

```bash
docker build -t ista-hub .
docker run -p 3000:3000 ista-hub
```

## Structure de la Base de Données (Supabase)

11 tables : `profiles`, `clubs`, `club_members`, `events`, `notifications`, `opportunities`, `registrations`, `resources`, `attendance`, `schedules`, `grades`.

Voir `docs/ARCHITECTURE.md` pour le schéma détaillé.

## Équipe

Projet de fin d'études (PFE) — Développé avec Next.js, Supabase et TypeScript.

## Licence

MIT

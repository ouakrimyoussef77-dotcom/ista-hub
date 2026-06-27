# ISTA Hub — Rapport de Projet de Fin d'Études

## 1. Résumé Exécutif

**ISTA Hub** est une plateforme web moderne de gestion académique destinée aux Instituts Spécialisés de Technologie Appliquée de l'OFPPT. Elle centralise l'ensemble des processus académiques : gestion des stagiaires, formateurs, clubs, événements, emplois du temps, notes, présences et ressources pédagogiques — dans une interface unifiée, moderne et adaptée aux besoins de l'ISTA.

> **Période :** Octobre 2025 — Juin 2026
> **Équipe :** PFE — Développement Full-Stack
> **Stack :** Next.js 16, Supabase, TypeScript, Tailwind CSS

---

## 2. Problématique

### Constats
- Fragmentation des outils de gestion (Excel, papiers, multiples applications)
- Absence de plateforme centralisée adaptée au système OFPPT
- Difficulté de suivi des stagiaires (notes, présence, clubs)
- Communication limitée entre les acteurs (administration, formateurs, stagiaires)

### Solution
Une plateforme web unique avec :
- **Tableau de bord** personnalisé pour chaque rôle
- **Gestion académique** complète (notes, présence, emploi du temps)
- **Portail collaboratif** (clubs, événements, ressources)
- **Communication** en temps réel (notifications)
- **Analytique** décisionnelle (tendances, insights)

---

## 3. Fonctionnalités Implémentées

### Fonctionnalités de Base ✓

| Module | Fonctionnalités |
|---|---|
| **Authentification** | Inscription, connexion, rôles (stagiaire/formateur/admin), suspension de compte |
| **Profils** | CRUD, pagination, recherche, filtres par rôle |
| **Notes** | Saisie CC1/CC2/Examen, calcul automatique de la moyenne, validation 0-20 |
| **Emploi du Temps** | Consultations, filtres (centre, filière, groupe, formateur), gestion des conflits |
| **Présences** | Marquage par séance, statistiques par étudiant |
| **Clubs** | Création, gestion des membres |
| **Événements** | Création, inscription, catégories, calendrier |
| **Ressources** | Médiathèque de cours et documents |
| **Opportunités** | Stages, bourses, emplois |
| **Notifications** | Temps réel (Supabase Realtime), marquage lu/non lu |

### Fonctionnalités Avancées ✓

| Module | Fonctionnalités |
|---|---|
| **Dashboard Analytique** | Tendances de présence, distribution des notes, participation aux clubs, échéances, activité récente |
| **Recherche Globale** | Palette de commandes (Ctrl+K), recherche multi-entités (6 types) |
| **Calendrier Intelligent** | Vues mois/semaine/jour/liste, intégration cours + événements |
| **Profil Enrichi** | 5 onglets (Aperçu, Académique, Présences, Clubs, Activité), graphiques |
| **Insights Admin** | Métriques plateforme, visualisations (barres, camembert) |
| **Export CSV** | Export des données tabulaires |
| **Thème Clair/Sombre** | Basculement en temps réel |

---

## 4. Architecture Technique

### Frontend

```
                    ┌─────────────────────────────┐
                    │      Navigateur Client        │
                    │  React 19 + Next.js 16        │
                    │  Server/Client Components     │
                    └──────────┬──────────────────┘
                               │
                    ┌──────────▼──────────────────┐
                    │    Next.js App Router         │
                    │  26 Routes + 4 API Routes     │
                    └──────────┬──────────────────┘
                               │
                    ┌──────────▼──────────────────┐
                    │   Composants UI              │
                    │  Framer Motion, Recharts,    │
                    │  Lucide, Tailwind v4         │
                    └──────────┬──────────────────┘
                               │
                    ┌──────────▼──────────────────┐
                    │   Services Layer             │
                    │  11 services métier          │
                    └──────────┬──────────────────┘
```

### Backend (Supabase)

```
┌─────────────────────────────────────────────────────────┐
│                    Supabase Cloud                         │
│                                                          │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────┐ │
│  │   Auth       │  │  PostgreSQL │  │    Realtime       │ │
│  │  (JWT, SSO) │  │  11 tables  │  │  (Notifications)  │ │
│  └─────────────┘  └─────────────┘  └──────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

### Sécurité

- **Middleware** (src/proxy.ts) : Protection des routes, suspension de compte, RBAC
- **API Auth** : Chaque route vérifie l'authentification et les rôles
- **Validation** : Côté serveur (inscription : centres/filières autorisés, notes : 0-20)
- **Logger** : Centralisé avec niveaux (debug → error)

---

## 5. Stack Technique Détaillée

| Technologie | Version | Rôle |
|---|---|---|
| Next.js | 16.2.7 | Framework full-stack (App Router) |
| React | 19.2.4 | Bibliothèque UI |
| TypeScript | 5.x | Typage statique strict |
| Supabase SSR | 0.10.3 | Auth + DB côté serveur |
| Supabase JS | 2.108.0 | Client navigateur |
| Tailwind CSS | v4 | Styles utilitaires |
| Framer Motion | 12.40.0 | Animations fluides |
| Recharts | 3.8.1 | Graphiques interactifs |
| React Hook Form | 7.78.0 | Formulaires performants |
| Zod | 4.4.3 | Validation schémas |
| TanStack Query | 5.101.0 | Cache et état serveur |
| TanStack Table | 8.21.3 | Tableaux de données |
| date-fns | 4.4.0 | Manipulation de dates |
| Lucide React | 1.17.0 | Iconographie |
| Sonner | 2.0.7 | Notifications toast |
| clsx + tailwind-merge | — | Gestion des classes |

---

## 6. Mesures de Sécurité

- [x] Authentification obligatoire pour 20+ routes
- [x] Contrôle d'accès basé sur les rôles (3 niveaux)
- [x] Validation côté serveur pour toutes les saisies
- [x] Gestion des comptes suspendus
- [x] Protection auto-modification admin
- [x] Filtrage des données par rôle (stagiaire → ses notes uniquement)
- [x] Logger centralisé (pas de console.log en production)
- [x] Middleware protecteur (Next.js 16 Proxy)

---

## 7. Performance

- **Server Components** par défaut (rendu serveur, bundle réduit)
- **Client Components** minimaux (uniquement quand nécessaire)
- **Streaming** (loading.tsx pour chaque route)
- **Recharts** chargé uniquement côté client (dynamique)
- **Images** optimisées (next/image)
- **Cache** navigateur via TanStack Query

---

## 8. Roadmap Future (v2)

### Court Terme (3 mois)
1. **Tests E2E** — Playwright pour les parcours critiques
2. **Mode Hors-Ligne** — Service worker, cache des données
3. **Notifications Push** — Web Push API / Supabase Realtime

### Moyen Terme (6 mois)
4. **Internationalisation** — Support Arabe/Français/Anglais
5. **Application Mobile** — React Native / PWA
6. **Système de Paiement** — Intégration des frais de scolarité

### Long Terme (12 mois)
7. **IA Académique** — Prédiction de réussite, recommandation de modules
8. **Intégration OFPPT National** — API中央政府ale
9. **Marché des compétences** — Mise en relation stagiaires-entreprises

---

## 9. Statistiques du Projet

| Métrique | Valeur |
|---|---|
| Routes | 26 |
| API Routes | 4 |
| Services | 11 |
| Composants UI | 30 |
| Fichiers TypeScript | 60+ |
| Lignes de code | ~15 000 |
| Tables Supabase | 11 |
| Niveaux d'accès | 3 (stagiaire, formateur, admin) |
| Tests unitaires | 20+ cas |
| Build | ✅ Passe (0 erreur) |
| TypeScript | ✅ Strict (0 erreur) |
| ESLint | ✅ 0 erreur |

---

## 10. Conclusion

ISTA Hub répond aux besoins de gestion académique de l'ISTA en offrant une plateforme centralisée, moderne et évolutive. L'architecture technique (Next.js + Supabase) garantit la maintenabilité et la scalabilité. Les fonctionnalités avancées (dashboard analytique, calendrier intelligent, recherche globale) positionnent ISTA Hub comme une solution compétitive face aux outils existants.

Le projet est **prêt pour la production** et peut être déployé immédiatement sur Vercel.

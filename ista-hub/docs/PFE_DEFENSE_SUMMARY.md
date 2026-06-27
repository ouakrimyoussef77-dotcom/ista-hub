# ISTA Hub — Présentation Soutenance PFE

## Slide 1 : Introduction
**ISTA Hub** — Plateforme de Gestion Académique pour l'ISTA

> Développement Web Full-Stack | Next.js + Supabase
> PFE 2025-2026

---

## Slide 2 : Problématique

| Problème | Impact |
|---|---|
| Outils fragmentés (Excel, papier, multiples apps) | Perte de temps, erreurs |
| Pas de plateforme centralisée OFPPT | Manque de vision globale |
| Suivi difficile des stagiaires | Notes, présence, clubs dispersés |
| Communication limitée | Administration ↔ Formateurs ↔ Stagiaires |

**Solution :** Une plateforme **unique**, **moderne**, **centralisée**

---

## Slide 3 : Objectifs

1. ✅ Gérer les stagiaires, formateurs, administrateurs
2. ✅ Centraliser notes, présence, emplois du temps
3. ✅ Faciliter la vie associative (clubs, événements)
4. ✅ Fournir des outils d'analyse et de décision
5. ✅ Être prêt pour la production

---

## Slide 4 : Stack Technique

| Couche | Technologie |
|---|---|
| **Framework** | Next.js 16 (App Router) |
| **UI** | React 19 + Tailwind CSS v4 |
| **Base de données** | Supabase (PostgreSQL) |
| **Auth** | Supabase SSR (JWT) |
| **État** | TanStack Query |
| **Graphiques** | Recharts |
| **Animations** | Framer Motion |
| **Déploiement** | Vercel (CI/CD) |

---

## Slide 5 : Architecture

```
Client → Next.js App Router (26 routes)
           → Server Components (rendu serveur)
           → Client Components (interactivité)
             → Services Layer (11 services)
               → Supabase API
                 → PostgreSQL (11 tables)
```

### Sécurité
- Middleware proxy (20+ routes protégées)
- RBAC (3 rôles)
- Validation serveur
- Logger centralisé

---

## Slide 6 : Fonctionnalités Principales

| Module | Description |
|---|---|
| **Dashboard** | Vue personnalisée par rôle, analytique temps réel |
| **Notes** | Saisie CC1/CC2/Examen, moyenne auto, barème 0-20 |
| **Présences** | Marquage par séance, statistiques |
| **Clubs** | Création, gestion membres, activités |
| **Événements** | Planning, inscriptions, catégories |
| **Ressources** | Médiathèque cours/documents |

---

## Slide 7 : Fonctionnalités Avancées

| Fonctionnalité | Impact |
|---|---|
| **Dashboard Analytique** | Tendances présence, distribution notes, échéances |
| **Recherche Globale (Ctrl+K)** | Accès rapide aux 6 types d'entités |
| **Calendrier Intelligent** | Vues mois/semaine/jour/liste |
| **Profil Enrichi** | 5 onglets avec graphiques |
| **Insights Admin** | Métriques plateforme + visualisations |
| **Export CSV** | Données tabulaires |

---

## Slide 8 : Sécurité

- [ ] Authentification obligatoire (JWT)
- [ ] Contrôle d'accès par rôle (stagiaire/formateur/admin)
- [ ] Validation côté serveur de toutes les saisies
- [ ] Protection auto-modification admin
- [ ] Filtrage des données par rôle
- [ ] Gestion des comptes suspendus
- [ ] Logger centralisé (pas de console.log en production)

---

## Slide 9 : Résultats & Performance

| Métrique | Résultat |
|---|---|
| Routes | **26** |
| API Routes | **4** |
| Services | **11** |
| TypeScript | **0 erreurs** (strict) |
| ESLint | **0 erreurs** |
| Build | ✅ **Succès** |
| Tests | **20+ cas** (Vitest) |
| Score plateforme | **88/100** |
| Accessibilité | 70% (axe à améliorer) |

---

## Slide 10 : Base de Données (11 Tables)

```
Profiles ──── Grades
  │            │
  ├─────── Attendance
  │
  ├─── Club Members ─── Clubs
  │
  ├─── Event Registrations ─── Events
  │
  ├─── Notifications
  │
  └─── (Centre, Filière, Groupe: enums)
  
Opportunities
Resources
Schedules
```

---

## Slide 11 : Roadmap v2

| Horizon | Fonctionnalité |
|---|---|
| **3 mois** | Tests E2E (Playwright), mode hors-ligne, notifications push |
| **6 mois** | Support Arabe/Français, app mobile (React Native) |
| **12 mois** | IA académique (prédiction réussite), intégration OFPPT national |

---

## Slide 12 : Conclusion

### Points Forts
- ✅ Plateforme **centralisée** et **moderne**
- ✅ Architecture **scalable** (Next.js + Supabase)
- ✅ **Prêt pour la production** (Vercel)
- ✅ Sécurisé (auth, RBAC, validation)

### Axes d'Amélioration
- Accessibilité (score 70%)
- Tests E2E
- Mode hors-ligne
- Support multilingue

### En Résumé
**ISTA Hub** est une solution complète, évolutive et prête à l'emploi pour la gestion académique de l'ISTA.

---

## Questions & Démo

| Sujet | À Démontrer |
|---|---|
| Auth | Inscription, connexion, rôles |
| CRUD | Création d'un stagiaire, saisie de notes |
| Dashboard | Graphiques, métriques |
| Recherche | Ctrl+K, navigation rapide |
| Calendrier | Navigation mois/semaine |
| Sécurité | Tentative d'accès non autorisé |
| Admin | Insights, export CSV |

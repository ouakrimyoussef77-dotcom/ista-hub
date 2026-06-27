# Security Measures

## Authentication & Authorization

### Middleware (src/proxy.ts)
- Protège 20+ routes contre les accès non authentifiés
- Vérifie le statut du compte (suspendu → redirection login)
- Restreint l'accès admin : `/users`, `/settings`, `/insights`
- Restreint l'accès formateur+ : `/profiles`, `/club-members`
- Redirige les utilisateurs connectés depuis les pages auth

### API Routes
- `GET /api/grades` : Authentification requise, étudiants voient leurs notes uniquement
- `POST /api/grades` : Admin/Formateur uniquement, validation des notes (0-20)
- `DELETE /api/grades` : Admin/Formateur uniquement
- `POST /api/admin/users` : Admin uniquement, auto-modification interdite
- `POST /api/register` : Validation des centres et filières autorisées

### Données Sensibles
- Aucune clé secrète exposée côté client
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — clé publique (sûre pour exposition)
- Les RLS (Row Level Security) Supabase sont la deuxième couche de protection

## Data Validation

| Point d'entrée | Validation |
|---|---|
| Inscription | Centres et filières listes blanches, email valide, password ≥ 6 |
| Notes (API) | CC1/CC2/Examen entre 0 et 20, champs requis |
| Routes API | Paramètres UUID validés (schedules: trainer filter) |

## Known Gaps (v2)

- [ ] **Rate Limiting** : Ajouter une limitation de débit sur les API routes
- [ ] **CORS** : Configurer des origines autorisées explicites
- [ ] **CSP Headers** : Content Security Policy via next.config.ts
- [ ] **Row Level Security** : Activer RLS sur toutes les tables Supabase
- [ ] **Email Confirmation** : Activer la confirmation email obligatoire
- [ ] **Audit Log** : Logger les actions admin (promotion, suspension)
- [ ] **2FA** : Authentification à deux facteurs
- [ ] **Password Policy** : Exigences de complexité renforcées

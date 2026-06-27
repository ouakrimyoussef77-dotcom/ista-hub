# Architecture Overview

## Stack

```
Client (Browser)
    ↕ Next.js App Router
    ↕ React Server Components / Client Components
    ↕ Supabase SDK (ssr + client)
    ↕ Supabase Cloud (Auth, PostgreSQL, Realtime)
```

## Route Design

### Pages (26 routes)

```
/                              → Landing page (publique)
/login                         → Page de connexion
/register                      → Inscription
/forgot-password               → Mot de passe oublié
/dashboard                     → Tableau de bord (protégé)
/profile                       → Profil enrichi (protégé)
/calendar                      → Calendrier intelligent (protégé)
/insights                      → Insights admin (admin only)
/profiles                      → Gestion des profils (trainer+)
/clubs                         → Clubs
/club-members                  → Membres des clubs (trainer+)
/events                        → Événements
/attendance                    → Présences
/schedules                     → Emploi du temps
/grades                        → Notes
/opportunities                 → Opportunités
/resources                     → Médiathèque
/registrations                 → Inscriptions (trainer+)
/notifications                 → Notifications
/users                         → Utilisateurs (admin)
/settings                      → Paramètres (admin)
```

### API Routes (4)

```
POST /api/register        → Inscription utilisateur
GET  /api/grades          → Liste des notes (protégé)
POST /api/grades          → Création/Modification note (admin/trainer)
DELETE /api/grades        → Suppression note (admin/trainer)
GET  /api/schedules       → Emploi du temps
POST /api/admin/users     → Actions admin (promotion, suspension)
```

## Middleware (src/proxy.ts)

- S'applique à toutes les routes sauf `/_next`, `/api/`, `/auth/callback`
- Vérifie l'authentification pour les routes protégées
- Redirige les utilisateurs suspendus
- Restreint l'accès admin pour `/users`, `/settings`, `/insights`
- Restreint l'accès trainer+ pour `/profiles`, `/club-members`

## Services Layer

11 services dans `src/services/` :
- `profilesService` — CRUD profils avec pagination et recherche
- `gradesService` — Gestion des notes
- `attendanceService` — Présences avec gestion d'erreur "table not found"
- `clubsService` — Clubs
- `clubMembersService` — Membres clubs
- `eventsService` — Événements avec filtres
- `notificationsService` — Notifications avec Realtime
- `opportunitiesService` — Opportunités
- `registrationsService` — Inscriptions événements
- `resourcesService` — Ressources pédagogiques
- `schedulesService` — Emploi du temps

## Database Schema (Supabase)

### profiles
| Column | Type | Description |
|---|---|---|
| id | uuid PK | Référence auth.users |
| full_name | text | Nom complet |
| email | text | Email |
| city | text | Ville |
| center | text | Centre ISTA |
| specialization | text | Filière |
| bio | text | Biographie |
| avatar_url | text | URL avatar |
| role | text | admin / trainer / student |
| department | text | Active / Suspended |
| created_at | timestamptz | Date création |

### clubs
| Column | Type |
|---|---|
| id | int4 PK |
| name | text |
| description | text |
| logo_url | text |
| created_at | timestamptz |

### club_members
| Column | Type |
|---|---|
| id | int4 PK |
| club_id | int4 FK → clubs |
| user_id | uuid FK → profiles |
| joined_at | timestamptz |

### events
| Column | Type |
|---|---|
| id | int4 PK |
| title | text |
| description | text |
| location | text |
| image_url | text |
| event_date | timestamptz |
| category | text |
| created_by | uuid FK → profiles |
| created_at | timestamptz |

### notifications
| Column | Type |
|---|---|
| id | int4 PK |
| title | text |
| is_read | bool |
| user_id | uuid FK → profiles |
| created_at | timestamptz |

### opportunities
| Column | Type |
|---|---|
| id | int4 PK |
| title | text |
| description | text |
| type | text (internship/scholarship/job) |
| company | text |
| location | text |
| apply_url | text |
| status | text |
| deadline | date |
| created_at | timestamptz |

### registrations
| Column | Type |
|---|---|
| id | int4 PK |
| event_id | int4 FK → events |
| user_id | uuid FK → profiles |
| status | text (pending/approved/rejected) |
| created_at | timestamptz |

### resources
| Column | Type |
|---|---|
| id | int4 PK |
| title | text |
| description | text |
| category | text |
| file_url | text |
| uploaded_by | uuid FK → profiles |
| created_at | timestamptz |

### attendance
| Column | Type |
|---|---|
| id | uuid PK |
| student_id | uuid FK → profiles |
| session_date | date |
| status | text (Present/Absent/Late/Excused) |
| notes | text |
| created_at | timestamptz |

### schedules
| Column | Type |
|---|---|
| id | uuid PK |
| centre | text |
| filiere | text |
| group_name | text |
| module | text |
| trainer_id | uuid FK → profiles |
| room | text |
| day | text (Lundi-Samedi) |
| start_time | time |
| end_time | time |
| created_at | timestamptz |
| updated_at | timestamptz |

### grades
| Column | Type |
|---|---|
| id | uuid PK |
| student_id | uuid FK → profiles |
| module | text |
| cc1 | numeric (0-20) |
| cc2 | numeric (0-20) |
| exam | numeric (0-20) |
| average | numeric (generated) |
| remark | text |
| created_at | timestamptz |
| updated_at | timestamptz |

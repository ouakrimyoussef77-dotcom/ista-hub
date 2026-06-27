# Runbook de Production — ISTA Hub

## Vue d'ensemble

Ce runbook contient toutes les procédures opérationnelles nécessaires à la gestion quotidienne de l'application ISTA Hub en production.

---

## 1. Checklist de Déploiement

### Pré-déploiement

- [ ] `git pull origin main` — branche à jour
- [ ] `npx tsc --noEmit` — 0 erreurs TypeScript
- [ ] `npx eslint src/` — 0 erreurs, warnings pré-existants uniquement
- [ ] `npx next build` — succès, **43 routes** toutes vertes
- [ ] Les migrations Supabase sont versionnées dans `supabase/migrations/`
- [ ] Les variables d'environnement sont définies dans Vercel
- [ ] Le fichier `.env.example` est à jour
- [ ] Aucun `console.log` (remplacé par `logger`)
- [ ] Les 5 migrations ont été appliquées sur la base de production

### Post-déploiement

- [ ] Page d'accueil (`/`) charge sans erreur
- [ ] Authentification fonctionnelle (connexion / inscription)
- [ ] Tableau de bord affiche les données utilisateur
- [ ] Routes API répondent (200 OK) : `/api/grades`, `/api/schedules`, `/api/register`
- [ ] Sentry ne montre aucune nouvelle erreur
- [ ] Vercel Analytics montre des requêtes entrantes
- [ ] Les webhooks/CRON sont exécutés (si configurés)

### Déploiement Vercel

```bash
# Déploiement standard (automatique via GitHub)
git push origin main

# Déploiement manuel
vercel --prod

# Vérifier le statut
vercel list
vercel inspect <deployment-url>
```

---

## 2. Tableaux de Bord de Monitoring

### Supabase Dashboard

**URL** : `https://supabase.com/dashboard/project/<PROJECT_REF>`

| Section | Usage |
|---|---|
| **Database → Performance** | Identifier les requêtes lentes, index manquants |
| **Database → Backups** | Vérifier les sauvegardes automatiques |
| **Authentication → Users** | Gérer les utilisateurs, vérifier les connexions |
| **Authentication → Logs** | Auditer les tentatives de connexion |
| **Storage → Buckets** | Vérifier l'utilisation du stockage |
| **SQL Editor** | Exécuter des requêtes de diagnostic |
| **Logs → Postgres** | Consulter les logs de base de données |
| **Logs → Auth** | Consulter les logs d'authentification |

### Vercel Dashboard

**URL** : `https://vercel.com/<team>/<project>`

| Section | Usage |
|---|---|
| **Deployments** | Historique des déploiements, rollback |
| **Logs** | Logs en temps réel de l'application |
| **Analytics** | Trafic, performances, erreurs |
| **Speed Insights** | Core Web Vitals (LCP, FID, CLS) |
| **Environment Variables** | Configuration des variables d'environnement |
| **Domains** | Gestion des domaines et DNS |

### Sentry Dashboard

**URL** : `https://sentry.io/organizations/<org>/projects/ista-hub/`

| Section | Usage |
|---|---|
| **Issues** | Erreurs non résolues, fréquence |
| **Performance** | Traces de performance, transactions lentes |
| **Releases** | Suivi des versions déployées |
| **Alerts** | Alertes configurées |
| **Dashboard** | Vue d'ensemble des erreurs |

---

## 3. Opérations Courantes

### 3.1 Consulter les Logs

```bash
# Logs Vercel (temps réel)
vercel logs

# Logs Vercel pour un déploiement spécifique
vercel logs <deployment-url>

# Logs Supabase (via CLI)
supabase logs --project-ref <REF_PROJET>
```

### 3.2 Redémarrer les Services

```bash
# Supabase n'a pas de redémarrage direct, mais on peut :
# 1. Forcer un nouveau déploiement pour rafraîchir les connexions
# 2. Dans les cas extrêmes : contacter le support Supabase

# Redéploiement Vercel (force un redémarrage)
npx vercel --prod --force
```

### 3.3 Vider les Caches

```bash
# Cache Next.js (build)
# Se fait automatiquement à chaque déploiement

# Cache navigateur / CDN
# Vercel purge automatiquement le cache CDN à chaque déploiement

# Vider le cache côté serveur (si présent)
# Redis / Memcached : commandes spécifiques au service

# Invalidation manuelle Vercel
curl -X POST "https://api.vercel.com/v1/projects/<PROJECT_ID>/cache" \
  -H "Authorization: Bearer <TOKEN>"
```

### 3.4 Sauvegarde Manuelle

```bash
# Voir backup-strategy.md pour les détails complets
npx supabase db dump --file backup_$(date +%Y%m%d_%H%M).sql
```

### 3.5 Exécuter des Migrations

```bash
# Appliquer les migrations en attente
npx supabase migration up
```

---

## 4. Guide de Montée en Charge (Scaling)

### Indicateurs de Saturation

| Ressource | Seuil d'Alerte | Action |
|---|---|---|
| **CPU Supabase** | > 80% pendant 10 min | Passer au plan Supabase supérieur (Pro → Team) |
| **Connexions DB** | > 80% du pool | Augmenter le pool de connexions |
| **Stockage Storage** | > 80% de la capacité | Nettoyer les fichiers obsolètes ou augmenter le quota |
| **Temps de réponse API** | > 2s (p95) | Optimiser les requêtes, ajouter des index |
| **Erreurs 5xx** | > 1% des requêtes | Investiguer immédiatement |

### Plan de Scaling

#### Étape 1 — Optimisation (coût nul)
- Ajouter des index manquants sur les tables fréquemment requêtées
- Activer le cache des requêtes Supabase
- Utiliser des paginations sur les listes (déjà implémenté)
- Vérifier les plans de requêtes avec `EXPLAIN ANALYZE`

#### Étape 2 — Plan Supabase Supérieur

```bash
# Pro → Team ($599/mois) si :
# - Base de données > 8 GB
# - Connexions simultanées > 200
# - Besoin de PITR avancé

# Team → Enterprise si :
# - Besoin de compliance (HIPAA, SOC2)
# - Support dédié 24/7
# - Besoin de réplicas en lecture
```

#### Étape 3 — Architecture Distribuée
- Implémenter un cache Redis pour les sessions et requêtes fréquentes
- Utiliser un CDN (Vercel Edge Functions) pour les pages statiques
- Séparer les workloads (lecture/écriture) avec des réplicas
- Implémenter une file d'attente pour les traitements asynchrones

---

## 5. Réponse aux Incidents

### 5.1 Taux d'Erreur Élevé

#### Symptômes
- Sentry montre un pic d'erreurs
- Vercel Analytics : augmentation des 4xx/5xx
- Utilisateurs signalent des problèmes

#### Triage

```bash
# 1. Identifier l'erreur dans Sentry
# Sentry → Issues → Trier par fréquence

# 2. Consulter les logs Vercel
vercel logs --since "15 minutes ago"

# 3. Vérifier la base de données
supabase logs --project-ref <REF> --since "15 min ago"
```

#### Actions Correctives

| Cause | Action |
|---|---|
| Erreur de code | Rollback Vercel vers le dernier déploiement stable |
| Dépendance défaillante | Mettre à jour ou épingler la version |
| Base de données saturée | Voir section Scaling |
| Migration invalide | Rollback de la migration |
| Attaque DDoS | Contacter Vercel Support, activer WAF |

### 5.2 Requêtes Lentes

#### Symptômes
- Pages qui mettent > 3s à charger
- Timeout API
- CPU base de données élevé

#### Diagnostic

```sql
-- Identifier les requêtes lentes (via Supabase SQL Editor)
SELECT query,
       calls,
       total_time / 1000 AS total_seconds,
       mean_time / 1000 AS mean_seconds,
       rows
FROM pg_stat_statements
ORDER BY total_time DESC
LIMIT 10;
```

```bash
# Vérifier les index manquants
# Supabase Dashboard → Database → Performance → Missing indexes
```

#### Actions Correctives

```sql
-- Ajouter un index manquant (exemple)
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_grades_student_id
ON grades (student_id);

-- Optimiser une requête avec EXPLAIN ANALYZE
EXPLAIN ANALYZE
SELECT * FROM grades
WHERE student_id = '...'
  AND created_at > NOW() - INTERVAL '30 days';
```

### 5.3 Échecs d'Authentification

#### Symptômes
- Erreurs `401 Unauthorized` fréquentes
- Utilisateurs bloqués après connexion
- Logs Auth avec taux d'échec élevé

#### Diagnostic

```bash
# 1. Vérifier les logs Auth Supabase
# Supabase Dashboard → Authentication → Logs

# 2. Vérifier la configuration Auth
# Supabase Dashboard → Authentication → Settings
# - Vérifier l'URL du site
# - Vérifier les redirect URLs
# - Vérifier les providers activés
```

#### Actions Correctives

| Cause | Action |
|---|---|
| Mauvais JWT secret | Régénérer dans Supabase Dashboard |
| Session expirée | Vérifier `SESSIONS_MAX_AGE` (défaut : 3600s) |
| Utilisateur suspendu | Vérifier `profiles.status` | Voir Admin → Users |
| Mauvais redirect URL | Mettre à jour dans Supabase → Auth Settings |
| Provider OAuth défaillant | Vérifier les clés API du provider |

---

## 6. Endpoints de Health Check

### Points de Surveillance

| Endpoint | Vérifie | Fréquence | Seuil |
|---|---|---|---|
| `/` | Page d'accueil | 1 min | Status 200 |
| `/api/health` (à créer) | Base de données + Auth | 1 min | Status 200, DB connectée |
| `/api/auth/session` | Auth fonctionnelle | 5 min | Retourne 200 ou 401 (normal) |
| `POST /api/auth/login` | Login fonctionnel | 10 min | Pas d'erreur 5xx |

### Exemple de Script de Health Check

```powershell
# health_check.ps1
param(
    [string]$BaseUrl = "https://ista-hub.vercel.app",
    [string]$SlackWebhookUrl = ""
)

$results = @()

# Test 1 : Page d'accueil
try {
    $response = Invoke-WebRequest -Uri $BaseUrl -Method GET -TimeoutSec 10
    $status = if ($response.StatusCode -eq 200) { "OK" } else { "FAIL" }
} catch {
    $status = "FAIL - $($_.Exception.Message)"
}
$results += [PSCustomObject]@{ Endpoint = "GET /"; Status = $status }

# Test 2 : API (vérifier que le serveur répond)
try {
    $response = Invoke-WebRequest -Uri "$BaseUrl/api/grades" -Method GET -TimeoutSec 10
    $status = if ($response.StatusCode -ne 500) { "OK" } else { "FAIL" }
} catch {
    $status = "OK (attendu - non authentifié)"  # 401/403 attendu sans token
}
$results += [PSCustomObject]@{ Endpoint = "GET /api/grades"; Status = $status }

# Afficher les résultats
$results | Format-Table -AutoSize

# Notifier Slack si échecs
$failures = $results | Where-Object { $_.Status -like "FAIL*" }
if ($failures.Count -gt 0 -and $SlackWebhookUrl) {
    $body = @{
        text = "[ISTA Hub] ALERTE - Health Check : $($failures.Count) échec(s)`n$($failures | Out-String)"
    } | ConvertTo-Json
    Invoke-RestMethod -Uri $SlackWebhookUrl -Method POST -Body $body -ContentType "application/json"
}
```

### Intégration avec Uptime Monitor

Service recommandé : **Better Uptime** ou **Pingdom** (gratuit jusqu'à 5 checks)

Configuration :
```
Check type : HTTP(S)
URL        : https://ista-hub.vercel.app
Interval   : 1 minute
Timeout    : 10 seconds
Status     : 200 (success)
```

---

## 7. Procédures d'Urgence

### 7.1 Verrouillage du Site

```bash
# Activer le mode maintenance via Vercel
# 1. Créer un fichier _maintenance.html à la racine du public/
# 2. Configurer un rewrite dans vercel.json vers ce fichier
# 3. Ou modifier la variable d'environnement SITE_MAINTENANCE=true

# Option rapide : modifier le DNS pour pointer vers une page statique
# ou contacter Vercel Support pour activer le "maintenance mode"
```

### 7.2 Désactivation des Comptes

```bash
# Via API Supabase (désactiver un utilisateur spécifique)
curl -X PATCH "https://<PROJECT>.supabase.co/auth/v1/admin/users/<USER_ID>" \
  -H "apikey: <SERVICE_ROLE_KEY>" \
  -H "Authorization: Bearer <SERVICE_ROLE_KEY>" \
  -H "Content-Type: application/json" \
  -d '{"ban_duration": "0"}'
```

### 7.3 Réinitialisation Complète

```bash
# Dernier recours : tout reconstruire
# 1. Sauvegarder la base de données
npx supabase db dump --file emergency_backup.sql

# 2. Reset la base de données locale
npx supabase db reset --linked

# 3. Réappliquer toutes les migrations
npx supabase migration up

# 4. Redéployer
git push origin main --force
```

---

## 8. Alertes Recommandées

### Alertes Sentry

| Alerte | Condition | Action |
|---|---|---|
| Erreurs 500 | > 5 en 5 minutes | Slack : #alerts |
| Erreurs nouvelles | 1 occurrence | Slack : #alerts |
| Performance dégradée | P95 > 3s | Email : équipe technique |

### Alertes Vercel

| Alerte | Condition | Action |
|---|---|---|
| Déploiement échoué | Build failed | Slack : #deploy |
| Trafic anormal | 2x le volume normal | Email : administrateur |

### Alertes Supabase

| Alerte | Condition | Action |
|---|---|---|
| CPU/base de données | > 80% | Slack : #alerts |
| Connexions max | > 90% | Slack : #alerts |
| Stockage | > 85% | Email : administrateur |

---

> **Dernière mise à jour** : Juin 2026

# Plan de Reprise d'Activité (PRA) — ISTA Hub

## Objectifs

Ce document décrit les procédures de reprise après sinistre pour l'application ISTA Hub. Il couvre les scénarios de panne critiques et les étapes de restauration.

---

## SLA Cibles

| Métrique | Cible | Définition |
|---|---|---|
| **RPO (Recovery Point Objective)** | ≤ 1 heure | Perte de données maximale acceptable |
| **RTO (Recovery Time Objective)** | ≤ 4 heures | Temps maximum pour rétablir le service |
| **Temps de détection** | ≤ 15 minutes | Délai avant détection d'un incident |
| **Temps de diagnostic** | ≤ 30 minutes | Délai pour identifier la cause racine |

---

## Contacts d'Urgence

### Support Technique

| Service | Contact | Priorité |
|---|---|---|
| **Supabase** | https://supabase.com/support | Critiques : Database, Auth |
| **Vercel** | https://vercel.com/help | Critiques : Déploiement, Domaines |
| **Gemini (Google AI)** | https://ai.google.dev | API AI |
| **Sentry** | https://sentry.io/support | Monitoring erreurs |
| **GitHub** | https://support.github.com | Code, CI/CD |

### Équipe Interne

| Rôle | Responsabilité |
|---|---|
| **Administrateur Système** | Infrastructure, base de données, déploiement |
| **Développeur Lead** | Corrections de code, rollback, migrations |
| **Chef de Projet** | Communication, validation des correctifs |

---

## 1. Crash Application (Panne Serveur)

### Symptômes
- Page blanche ou erreur 500 sur toutes les routes
- Les logs Vercel montrent des erreurs de runtime
- Impossible d'accéder à l'application

### Procédure de Reprise

```bash
# Étape 1 : Vérifier l'état sur Vercel
# Dashboard Vercel → Deployment → Logs

# Étape 2 : Vérifier que le build passe en local
git checkout main
git pull origin main
npm ci
npx tsc --noEmit
npx next build

# Étape 3 : Redéployer le dernier build stable
# Option A : Rollback Vercel (recommandé)
#   - Dashboard Vercel → Deployments
#   - Cliquer "..." sur le dernier déploiement stable
#   - Sélectionner "Promote to Production"

# Option B : Redéploiement forcé
# vercel --prod --force
```

### Vérification
- [ ] Page d'accueil accessible
- [ ] Authentification fonctionnelle
- [ ] API routes répondent (200 OK)
- [ ] Base de données connectée
- [ ] Aucune erreur dans Sentry

---

## 2. Corruption de Base de Données

### Symptômes
- Erreurs SQL dans les logs
- Données incohérentes ou manquantes
- Échec des requêtes API
- Erreurs `relation does not exist` ou `column not found`

### Procédure de Reprise

#### Étape 1 : Identifier la corruption

```sql
-- Vérifier l'intégrité des tables (via Supabase SQL Editor)
SELECT schemaname, tablename, tableowner
FROM pg_tables
WHERE schemaname = 'public';
```

#### Étape 2 : Restaurer depuis PITR (Supabase Pro)

```bash
# Via Supabase Dashboard :
# Database → Backups → Point-in-Time Recovery
# 1. Sélectionner le timestamp avant la corruption
# 2. Confirmer la restauration
# 3. Attendre la fin du processus (5-15 min)
```

#### Étape 3 : Restauration manuelle si PITR indisponible

```powershell
# restore_from_dump.ps1
param(
    [Parameter(Mandatory)]
    [string]$DumpFile,
    [Parameter(Mandatory)]
    [string]$TargetDbUrl
)

Write-Host "Restauration à partir de : $DumpFile"

# Obtenir la connection string depuis Supabase Dashboard :
# Project Settings → Database → Connection string (URI)

# Restaurer le dump
& "psql" $TargetDbUrl -f $DumpFile

if ($LASTEXITCODE -eq 0) {
    Write-Host "✓ Restauration réussie"
} else {
    Write-Error "✗ Échec de la restauration"
    exit 1
}
```

#### Étape 4 : Réappliquer les migrations manquantes

```bash
# Vérifier l'état des migrations
npx supabase migration list

# Réappliquer si nécessaire
npx supabase migration up
```

### Vérification
- [ ] Toutes les tables sont présentes
- [ ] Les RLS policies sont actives
- [ ] Les utilisateurs peuvent se connecter
- [ ] Les données critiques (profils, notes) sont intactes

---

## 3. Perte Accidentelle de Données

### Symptômes
- Suppression massive de données par un utilisateur
- Données écrasées par une mauvaise requête
- Attaque par suppression (malveillante)

### Procédure de Reprise

#### Étape 1 : Stopper les écritures (si sinistre actif)

```sql
-- Désactiver temporairement les insertions/updates publiques
-- Via Supabase SQL Editor
REVOKE INSERT, UPDATE ON ALL TABLES IN SCHEMA public
FROM anon, authenticated;
```

#### Étape 2 : Restaurer les données perdues

```bash
# Étape 2a : Identifier le dump le plus récent
ls -lt backups/db/*.sql | head -5

# Étape 2b : Restaurer la ou les tables concernées uniquement
# Extraire une table spécifique du dump
pg_restore --table=profiles --data-only --dbname=$TARGET_URL $DUMP_FILE
```

#### Étape 3 : Valider la restauration

```sql
-- Vérifier le nombre d'enregistrements restaurés
SELECT COUNT(*) FROM profiles;
SELECT COUNT(*) FROM grades;
```

#### Étape 4 : Rétablir les permissions

```sql
-- Réactiver les permissions normales
GRANT INSERT, UPDATE ON ALL TABLES IN SCHEMA public
TO anon, authenticated;
```

---

## 4. Échec de Déploiement

### Symptômes
- Build échoue sur Vercel
- Erreurs de compilation TypeScript
- Tests CI échouent
- Régressions fonctionnelles après déploiement

### Procédure de Reprise

#### Étape 1 : Rollback immédiat

```bash
# Rollback Vercel (instantané)
# Dashboard Vercel → Deployments → (commit précédent) → Promote to Production

# Rollback via CLI
vercel rollback
```

#### Étape 2 : Revert Git

```bash
# Option A : Revert (préserve l'historique)
git revert HEAD
git push origin main

# Option B : Reset (si nécessaire)
git reset --hard HEAD~1
git push origin main --force-with-lease
```

#### Étape 3 : Revert des migrations déployées

```bash
# Si la migration a été appliquée, la révoquer
# 1. Identifier la dernière migration
ls -la supabase/migrations/

# 2. Créer une migration de rollback manuelle
# Voir section "Rollback des Migrations" ci-dessous

# 3. Appliquer le rollback
npx supabase db push
```

#### Étape 4 : Déployer la correction

```bash
git checkout -b fix/rollback-issue
# Appliquer le correctif
git commit -m "fix: rollback deployment issue"
git push origin fix/rollback-issue
# Créer une PR → merger → déployer
```

---

## 5. Brèche de Sécurité

### Symptômes
- Accès non autorisé détecté dans les logs
- Utilisateurs suspects dans Auth
- Données exfiltrées
- Erreurs d'authentification massives

### Procédure de Reprise

#### Étape 1 : Contenir la brèche

```bash
# 1. Révoquer toutes les sessions actives
# Via Supabase Dashboard → Authentication → Users
# OU via API :
curl -X POST https://<PROJECT>.supabase.co/auth/v1/logout \
  -H "apikey: <ANON_KEY>"

# 2. Régénérer les clés API
# Supabase Dashboard → Project Settings → API → Regenerate keys

# 3. Activer MFA si désactivé
```

#### Étape 2 : Analyser l'impact

```sql
-- Vérifier les connexions suspectes
SELECT id, email, created_at, last_sign_in_at
FROM auth.users
WHERE last_sign_in_at > NOW() - INTERVAL '24 hours'
ORDER BY last_sign_in_at DESC;

-- Vérifier les RLS policies
SELECT tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public';
```

#### Étape 3 : Corriger

- Mettre à jour les secrets exposés (`.env`)
- Renouveler les tokens API (Gemini, Sentry, etc.)
- Contacter les fournisseurs (Supabase, Vercel) pour audit
- Restaurer les données si nécessaire (voir section 3)

#### Étape 4 : Renforcer la sécurité

- Activer les alertes de sécurité dans Supabase
- Vérifier les RLS policies sur toutes les tables
- Mettre en place un rate limiting plus strict
- Documenter la leçon apprise

---

## Rollback des Migrations

### Migration 1 — Club Leader Role

```sql
-- supabase/migrations/20260615000002_club_leader_role.sql
-- Rollback : Supprimer le rôle club_leader

ALTER TABLE profiles DROP CONSTRAINT IF EXISTS profiles_role_check;
ALTER TABLE profiles ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'trainer', 'student'));
```

### Migration 2 — Push Subscriptions

```sql
-- supabase/migrations/20260615000003_push_subscriptions.sql
-- Rollback : Supprimer la table push_subscriptions

DROP TABLE IF EXISTS push_subscriptions;
```

### Migration 3 — Messaging System

```sql
-- supabase/migrations/20260615000004_messaging_system.sql
-- Rollback : Supprimer les 5 tables du système de messagerie

DROP TABLE IF EXISTS attachments;
DROP TABLE IF EXISTS message_reads;
DROP TABLE IF EXISTS messages;
DROP TABLE IF EXISTS conversation_members;
DROP TABLE IF EXISTS conversations;
```

### Migration 4 — AI Assistant

```sql
-- supabase/migrations/20260615000005_ai_assistant.sql
-- Rollback : Supprimer les tables AI

DROP TABLE IF EXISTS ai_usage_logs;
DROP TABLE IF EXISTS ai_messages;
DROP TABLE IF EXISTS ai_conversations;
```

### Procédure de Rollback Complète

```bash
# 1. Créer un fichier de rollback
touch supabase/migrations/rollback.sql

# 2. Y ajouter les commandes DROP/ALTER appropriées (voir ci-dessus)

# 3. Exécuter le rollback
psql $SUPABASE_DB_URL -f supabase/migrations/rollback.sql

# 4. Supprimer les fichiers de migration du dossier
rm supabase/migrations/20260615000002_*.sql
rm supabase/migrations/20260615000003_*.sql

# 5. Réinitialiser l'état des migrations local
npx supabase migration repair --status reverted
```

---

## Plan de Communication en Cas d'Incident

| Phase | Action | Destinataire | Canal |
|---|---|---|---|
| **Détection** | Notifier l'équipe technique | Administrateur | Slack / Téléphone |
| **Diagnostic** | Mettre à jour toutes les 30 min | Équipe technique | Slack |
| **Reprise** | Annoncer le correctif | Parties prenantes | Email |
| **Post-mortem** | Rapport d'incident | Toute l'équipe | Email + Documentation |

---

## Tests de Reprise (Simulation)

### Test Mensuel

1. Simuler un crash applicatif → Rollback Vercel
2. Restaurer un dump dans une base de test
3. Vérifier l'intégrité des données restaurées

### Test Trimestriel

1. Simuler une corruption de base de données
2. Restaurer depuis PITR
3. Valider tous les flux utilisateur critiques

### Procédure de test

```bash
# 1. Créer une base de test Supabase
supabase projects create --name "ista-hub-dr-test"

# 2. Restaurer le dernier backup
psql $TEST_DB_URL -f backups/latest_dump.sql

# 3. Exécuter les vérifications
npx ts-node scripts/verify-restore.ts

# 4. Nettoyer
supabase projects delete --ref $TEST_PROJECT_REF
```

---

> **Dernière mise à jour** : Juin 2026

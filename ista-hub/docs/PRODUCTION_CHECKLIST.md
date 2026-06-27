# Production Checklist

## Environment

- [ ] `NEXT_PUBLIC_SUPABASE_URL` configuré
- [ ] `NEXT_PUBLIC_SUPABASE_ANON_KEY` configuré
- [ ] `NEXT_PUBLIC_LOG_LEVEL` défini sur `warn` (production)
- [ ] Aucune clé secrète exposée côté client

## Build

- [ ] `npx tsc --noEmit` → 0 erreurs
- [ ] `npx eslint src/` → 0 erreurs
- [ ] `npx next build` → succès
- [ ] Toutes les 26 routes sont générées
- [ ] Aucun warning de build

## Security

- [ ] Middleware (`proxy.ts`) protège toutes les routes sensibles
- [ ] Routes API authentifiées (sauf `/api/register`)
- [ ] Validation côté serveur pour l'inscription
- [ ] Gestion des comptes suspendus
- [ ] Routes admin protégées par rôle
- [ ] Aucune information sensible dans les logs client
- [ ] Headers de sécurité (CORS, CSP) — si reverse proxy

## Error Handling

- [ ] `error.tsx` global présent
- [ ] `global-error.tsx` présent
- [ ] `not-found.tsx` présent
- [ ] `loading.tsx` pour toutes les routes
- [ ] États vides affichés pour les listes vides
- [ ] Toasts d'erreur avec messages explicites

## Performance

- [ ] Server Components utilisés par défaut
- [ ] Client Components marqués `"use client"` minimalement
- [ ] Images optimisées (next/image)
- [ ] Recharts - composants chargés uniquement côté client
- [ ] Pas de dépendances lourdes inutilisées

## Analytics & Monitoring

- [ ] Logger centralisé (`src/lib/logger.ts`)
- [ ] Niveau de log configurable via env
- [ ] Pas de `console.log` dans le code (remplacé par logger)
- [ ] Plan de monitoring (optionnel : Sentry, Logtail)

## Backup

### Base de Données
```bash
# Exporter la BD Supabase
supabase db dump -f backup_$(date +%Y%m%d).sql

# Automatisation recommandée : Supabase Dashboard → Database → Backups
```
- [ ] Backups automatiques activés (Supabase Pro)
- [ ] Point de restauration disponible
- [ ] Script d'export manuel documenté

### Code
- [ ] Git avec tags de version
- [ ] Branche `main` protégée (GitHub)
- [ ] CI pipeline actif

## Monitoring Recommandé

### Vercel Analytics
- Trafic, performance, erreurs
- Activé dans le dashboard Vercel

### Supabase Dashboard
- Auth logs, erreurs DB, performance des requêtes
- Disponible dans le portail Supabase

### Optionnel : Sentry
```bash
npm i @sentry/nextjs
# Configurer DSN dans les variables d'environnement
```

## Rollback Plan

1. **Vercel** : Instantané — cliquer "Rollback" sur un déploiement précédent
2. **Supabase** : Restaurer depuis un backup dans Database → Backups
3. **Git** : `git revert <commit>` ou `git reset --hard <tag>`

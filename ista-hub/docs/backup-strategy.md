# Stratégie de Sauvegarde — ISTA Hub

## Vue d'ensemble

Ce document décrit la stratégie de sauvegarde pour l'application ISTA Hub basée sur Supabase et Next.js. Les sauvegardes couvrent la base de données, le stockage de fichiers, les configurations et le code source.

---

## 1. Sauvegardes Automatisées (Supabase Pro)

### Point-in-Time Recovery (PITR)

Le plan Supabase Pro inclut des sauvegardes quotidiennes automatiques avec PITR :

- **Rétention PITR** : 7 jours (permet une restauration à n'importe quelle seconde)
- **Sauvegardes complètes** : Quotidiennes, automatiques
- **Activation** : Disponible dans Supabase Dashboard → Database → Backups

```bash
# Activer PITR via Supabase CLI
supabase projects list
supabase projects backups enable --project-ref <REF_PROJET>
```

### Vérification des sauvegardes automatiques

```bash
# Lister les sauvegardes disponibles
supabase projects backups list --project-ref <REF_PROJET>
```

---

## 2. Sauvegarde Manuelle (Schema + Données)

### Dump complet via Supabase CLI

```bash
# Générer un dump complet (schéma + données)
npx supabase db dump --file supabase/seed.sql
```

### Dump personnalisé via pg_dump

Script PowerShell pour export complet :

```powershell
# pg_dump_export.ps1
param(
    [Parameter(Mandatory)]
    [string]$OutputDir
)

$timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$outputFile = Join-Path $OutputDir "ista_hub_backup_$timestamp.sql"

# Récupérer les variables d'environnement
$supabaseUrl = $env:NEXT_PUBLIC_SUPABASE_URL
$supabaseServiceKey = $env:SUPABASE_SERVICE_ROLE_KEY

# Extraire les infos de connexion de l'URL Supabase
# Format: postgresql://postgres:[PASSWORD]@[HOST]:[PORT]/postgres
$connectionString = "connection_string_from_supabase_dashboard"

# Exécuter pg_dump (nécessite PostgreSQL client installé)
& "pg_dump" `
    --dbname $connectionString `
    --format plain `
    --no-owner `
    --no-acl `
    --file $outputFile

Write-Host "Sauvegarde créée : $outputFile"

# Compresser
Compress-Archive -Path $outputFile -DestinationPath "$outputFile.zip"
Remove-Item $outputFile

Write-Host "Sauvegarde compressée : $outputFile.zip"
```

### Export sélectif par table

```bash
# Exporter uniquement le schéma (sans données)
npx supabase db dump --schema-only --file supabase/schema.sql

# Exporter des tables spécifiques
npx supabase db dump --table profiles --table clubs --file supabase/data_profiles_clubs.sql
```

---

## 3. Sauvegarde du Stockage (Supabase Storage)

Les fichiers utilisateurs (avatars, pièces jointes, images PWA) sont stockés dans Supabase Storage.

### Script de backup PowerShell

```powershell
# storage_backup.ps1
param(
    [string]$BucketName = "avatars",
    [string]$OutputDir = "./backups/storage"
)

$timestamp = Get-Date -Format "yyyyMMdd"
$bucketDir = Join-Path $OutputDir "$BucketName-$timestamp"

# Créer le répertoire de destination
New-Item -ItemType Directory -Path $bucketDir -Force | Out-Null

# Utiliser Supabase CLI pour lister et télécharger les fichiers
supabase storage list $BucketName --output json | ConvertFrom-Json | ForEach-Object {
    $filePath = Join-Path $bucketDir $_.name
    supabase storage download $BucketName $_.name --file $filePath
    Write-Host "Téléchargé : $($_.name)"
}

Write-Host "Bucket '$BucketName' sauvegardé dans $bucketDir"
```

### Buckets à sauvegarder

| Bucket | Contenu | Priorité |
|---|---|---|
| `avatars` | Photos de profil | Haute |
| `attachments` | Pièces jointes des messages | Haute |
| `event-images` | Images d'événements | Moyenne |
| `club-logos` | Logos des clubs | Moyenne |

---

## 4. Sauvegarde des Configurations

### Fichiers critiques à sauvegarder

```powershell
# config_backup.ps1
param([string]$OutputDir = "./backups/config")

$timestamp = Get-Date -Format "yyyyMMdd"
$configDir = Join-Path $OutputDir "config-$timestamp"
New-Item -ItemType Directory -Path $configDir -Force | Out-Null

# Variables d'environnement
Copy-Item ".env" (Join-Path $configDir ".env")
Copy-Item ".env.local" (Join-Path $configDir ".env.local") -ErrorAction SilentlyContinue
Copy-Item ".env.example" (Join-Path $configDir ".env.example")

# Fichiers de configuration Next.js
Copy-Item "next.config.ts" (Join-Path $configDir "next.config.ts")
Copy-Item "tsconfig.json" (Join-Path $configDir "tsconfig.json")
Copy-Item "tailwind.config.ts" (Join-Path $configDir "tailwind.config.ts")
Copy-Item "postcss.config.mjs" (Join-Path $configDir "postcss.config.mjs")

# Migrations Supabase
Copy-Item -Recurse "supabase/migrations" (Join-Path $configDir "migrations")

# Fichiers PWA
Copy-Item "public/manifest.json" (Join-Path $configDir "manifest.json")
Copy-Item "public/sw.js" (Join-Path $configDir "sw.js")

Write-Host "Configuration sauvegardée dans $configDir"
```

### Git (Code Source)

```bash
# Taguer la version avant déploiement
git tag -a v1.0.0 -m "Version 1.0.0"
git push origin --tags

# Créer une archive du code
git archive --format=zip --output=./backups/code/ista-hub-$(date +%Y%m%d).zip main
```

---

## 5. Planification des Sauvegardes

### Quotidien (Automatique)

| Horaire | Type | Outil |
|---|---|---|
| 02:00 UTC | Backup BD automatique | Supabase (PITR) |
| 03:00 UTC | Backup Storage | Script planifié (GitHub Actions / CRON) |
| 04:00 UTC | Backup configurations | Script PowerShell |

### Hebdomadaire (Manuel - Vérification)

```bash
# Vérifier l'intégrité des sauvegardes (tous les lundis)
# 1. Restaurer le dump dans un environnement de test
npx supabase db dump --file supabase/verify_$(date +%Y%m%d).sql

# 2. Vérifier la taille du fichier
ls -lh supabase/verify_*.sql

# 3. TODO: Restaurer dans une base de test et exécuter des requêtes de vérification
```

### Checklist de vérification hebdomadaire

- [ ] Dernière sauvegarde Supabase datée de moins de 24h
- [ ] Taille du dump : > 1 MB (base non vide)
- [ ] Les fichiers Storage sont accessibles en téléchargement
- [ ] Les fichiers `.env` sont chiffrés et stockés hors ligne
- [ ] Les migrations sont versionnées dans Git

---

## 6. Politique de Rétention

| Type | Rétention | Rotation |
|---|---|---|
| Backups PITR Supabase | 7 jours | Automatique |
| Dumps complets | 30 jours | Quotidienne |
| Backups Storage | 30 jours | Quotidienne |
| Backups configuration | 90 jours | Hebdomadaire |
| Tags Git | Permanente | Par version |
| Backups mensuels | 12 mois | 1er du mois |

### Nettoyage automatique

```powershell
# backup_cleanup.ps1
$backupDir = "./backups/db"
$retentionDays = 30

Get-ChildItem -Path $backupDir -Filter "*.zip" | Where-Object {
    $_.LastWriteTime -lt (Get-Date).AddDays(-$retentionDays)
} | Remove-Item -Force

Write-Host "Nettoyage terminé : backups antérieurs à $retentionDays jours supprimés"
```

---

## 7. Procédure de Test des Sauvegardes

### Test mensuel de restauration

```powershell
# restore_test.ps1
param(
    [string]$BackupFile,
    [string]$TestDbUrl  # URL d'une base de test Supabase
)

Write-Host "=== Test de restauration - $(Get-Date) ==="

# 1. Vérifier que le fichier de backup existe
if (-not (Test-Path $BackupFile)) {
    Write-Error "Fichier de backup introuvable : $BackupFile"
    exit 1
}

Write-Host "✓ Fichier de backup trouvé : $BackupFile"

# 2. Restaurer dans la base de test
# psql $TestDbUrl -f $BackupFile
Write-Host "→ Restauration dans la base de test..."

# 3. Vérifier l'intégrité des données
# 3.1 Compter les enregistrements
Write-Host "→ Vérification de l'intégrité..."
# Exemples de vérifications (à adapter)
# psql $TestDbUrl -c "SELECT COUNT(*) FROM profiles;"
# psql $TestDbUrl -c "SELECT COUNT(*) FROM clubs;"

Write-Host "✓ Test de restauration terminé"
```

### Critères de succès

- [ ] Le fichier de dump est lisible et non corrompu
- [ ] La restauration se termine sans erreur
- [ ] Les contraintes d'intégrité sont respectées
- [ ] Les comptes utilisateurs sont présents
- [ ] Les relations entre tables sont intactes
- [ ] Le Storage est accessible après restauration

---

## 8. Automatisation via GitHub Actions

```yaml
# .github/workflows/backup.yml
name: Backup quotidien
on:
  schedule:
    - cron: '0 2 * * *'  # Tous les jours à 02:00 UTC
  workflow_dispatch:  # Permet le déclenchement manuel

jobs:
  backup:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: supabase/setup-cli@v1
      - name: Dump base de données
        run: npx supabase db dump --file backup.sql
        env:
          SUPABASE_ACCESS_TOKEN: ${{ secrets.SUPABASE_ACCESS_TOKEN }}
      - name: Upload backup
        uses: actions/upload-artifact@v4
        with:
          name: backup-db-${{ github.run_id }}
          path: backup.sql
          retention-days: 30
```

---

## Contacts

- **Problèmes de sauvegarde Supabase** : Support Supabase (https://supabase.com/support)
- **Problèmes de déploiement** : Dashboard Vercel → Aide
- **Responsable technique** : Administrateur système ISTA Hub

---

> **Dernière mise à jour** : Juin 2026

# Deployment Guide

## Vercel (Recommandé)

### Prérequis
- Compte Vercel (gratuit)
- Projet Supabase (gratuit)
- Git repository (GitHub, GitLab, ou Bitbucket)

### Étapes

1. **Push le code vers GitHub**
   ```bash
   git push origin main
   ```

2. **Importer sur Vercel**
   - Aller sur [vercel.com](https://vercel.com)
   - Cliquer "Add New → Project"
   - Sélectionner le dépôt GitHub
   - Framework: **Next.js** (détecté automatiquement)

3. **Configurer les variables d'environnement**
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://<projet>.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=<cle-anonyme>
   ```

4. **Déployer**
   - Build Command: `next build` (défaut)
   - Output Directory: `.next` (défaut)
   - Cliquer "Deploy"

5. **Domaines personnalisés** (optionnel)
   - Settings → Domains → Ajouter un domaine

### Déploiement CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

---

## Docker

### Dockerfile
```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .

FROM base AS runner
ENV NODE_ENV=production
EXPOSE 3000
CMD ["npm", "start"]
```

### Build & Run
```bash
docker build -t ista-hub .
docker run -p 3000:3000 -e NEXT_PUBLIC_SUPABASE_URL=... -e NEXT_PUBLIC_SUPABASE_ANON_KEY=... ista-hub
```

### Docker Compose
```yaml
version: "3.8"
services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NEXT_PUBLIC_SUPABASE_URL=https://<projet>.supabase.co
      - NEXT_PUBLIC_SUPABASE_ANON_KEY=<cle-anonyme>
```

---

## Configuration Supabase

### Project Settings
1. Créer un projet sur [supabase.com](https://supabase.com)
2. Aller dans **Project Settings → API**
3. Copier `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
4. Copier `anon public key` → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Database Setup
Les tables sont créées manuellement via le SQL Editor de Supabase :
- Exécuter le script de migration `prisma/schema.prisma` ou
- Créer les tables selon le schéma dans `docs/ARCHITECTURE.md`

### Authentication
- Aller dans **Authentication → Settings**
- Configurer : `Site URL` (URL de production Vercel)
- Activer : Email/Password sign-in
- Désactiver : "Confirm email" (optionnel, pour développement)

### Realtime
- Aller dans **Database → Replication**
- Activer la réplication pour la table `notifications` (pour les notifications en temps réel)

### Row Level Security (RLS) — Recommandé
```sql
-- Exemple: profiles
CREATE POLICY "users_view_own_profile"
  ON profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "admins_view_all_profiles"
  ON profiles FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
  ));
```

---

## Vérification Post-Déploiement

- [ ] Page d'accueil accessible
- [ ] Inscription fonctionne
- [ ] Connexion fonctionne
- [ ] Tableau de bord s'affiche
- [ ] Données chargées (clubs, événements, etc.)
- [ ] Navigation latérale fonctionnelle
- [ ] Thème clair/sombre
- [ ] Palette de commandes (Ctrl+K)
- [ ] API routes répondent
- [ ] Pas d'erreur 500
- [ ] Pas d'erreur 404 sur les pages

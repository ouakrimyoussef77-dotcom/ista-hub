# Testing Strategy

## Stack

- **Framework** : Vitest
- **Rendering** : @testing-library/react
- **E2E** : Playwright (future)

## Structure

```
src/
├── __tests__/
│   ├── services/           # Tests unitaires des services
│   ├── components/         # Tests des composants
│   ├── api/                # Tests des routes API
│   └── auth/               # Tests d'authentification
```

## Test Categories

### 1. Unit Tests (Services)

Tester la logique métier isolée :
- `profilesService` — CRUD, pagination, recherche
- `gradesService` — Validation des notes (0-20)
- `attendanceService` — Gestion des statuts
- `analyticsService` — Agrégation de données

### 2. Integration Tests (API Routes)

Tester les routes API avec des requêtes HTTP simulées :
- `GET /api/grades` — Auth requis, filtrage par rôle
- `POST /api/grades` — Validation, permissions
- `POST /api/register` — Validation centres/filières
- `POST /api/admin/users` — Admin requis

### 3. Authentication Tests

- Redirection vers `/login` sans session
- Redirection vers `/dashboard` avec session active
- Suspension de compte → redirection vers `/login?suspended=true`
- Accès admin aux routes protégées

### 4. Role-Based Access Tests

- Stagiaire : voit uniquement ses notes/présences
- Formateur : voit ses étudiants
- Admin : voit tout
- Routes admin-inaccessibles aux non-admin

## Running Tests

```bash
# Tous les tests
npx vitest run

# Mode watch
npx vitest

# Avec couverture
npx vitest run --coverage

# Test spécifique
npx vitest run src/__tests__/services/grades.test.ts
```

## CI Integration

Les tests sont exécutés automatiquement via GitHub Actions :
- `npx vitest run` après chaque push
- Bloque le merge si les tests échouent
- Génère un rapport de couverture

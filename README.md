# Projet d'évaluation Docker

Ce projet est un squelette minimal pour l'évaluation Docker. Il comprend :

- **Frontend** : Application React (Vite) qui affiche une instruction récupérée depuis le backend
- **Backend** : API Node.js/Express qui lit l'instruction depuis PostgreSQL
- **Database** : Script SQL d'initialisation pour PostgreSQL

## Structure du projet

```
├── frontend/          # Application React (Vite)
├── backend/           # API Express
├── db/
│   └── init.sql       # Script d'initialisation PostgreSQL
├── secrets/
│   └── db_password.txt.example
├── compose.yaml
├── compose.prod.yaml
├── .env.example
└── README.md
```

## Prérequis

- Docker + Docker Compose (plugin)

## Installation (secrets + config)

1) Créer le secret DB (non commité) :

```bash
cp secrets/db_password.txt.example secrets/db_password.txt
```

2) (Optionnel) Surcharger ports/nom DB via `.env` (non secret) :

```bash
cp .env.example .env
```

## Configuration

### Backend

Variables d'environnement possibles (utilisées via Docker Compose) :

| Variable | Description | Exemple |
|----------|-------------|---------|
| `PORT` | Port du serveur Express | `3001` |
| `DATABASE_URL` | URL PostgreSQL (optionnel) | `postgresql://...` |
| `DB_HOST` | Hôte PostgreSQL | `db` |
| `DB_PORT` | Port PostgreSQL | `5432` |
| `DB_USER` | User PostgreSQL | `postgres` |
| `DB_NAME` | DB PostgreSQL | `evaluation` |
| `DB_PASSWORD_FILE` | Fichier secret du password | `/run/secrets/db_password` |

### Frontend

En dev, le serveur Vite proxy `/api` vers le backend (variable côté serveur Vite) :

| Variable | Description | Exemple |
|----------|-------------|---------|
| `VITE_DEV_PROXY_TARGET` | Target du proxy Vite | `http://backend:3001` |

## Endpoint API

### GET /api/instruction

Récupère la première instruction de la base de données.

**Réponse succès (200)** :
```json
{
  "id": 1,
  "message": "Réalise le docker-compose et branche le front sur le back. Bonne chance !",
  "created_at": "2024-12-17T12:00:00.000Z"
}
```

**Réponse erreur (404)** :
```json
{
  "error": "No instruction found"
}
```

## Schéma de la base de données

Table `instructions` :

| Colonne | Type | Description |
|---------|------|-------------|
| `id` | SERIAL | Clé primaire auto-incrémentée |
| `message` | TEXT | Message de l'instruction |
| `created_at` | TIMESTAMPTZ | Date de création |

## Votre mission

**Vous devez créer les Dockerfiles et le docker-compose.yaml pour conteneuriser cette application.**

Consultez le guide d'évaluation pour les exigences détaillées.

## Docker

### Mode développement (containers + hot reload)

```bash
docker compose up --build
```

Accès :
- Frontend (point d’entrée unique) : `http://localhost:5173`

### Mode “prod locale” (simulation)

```bash
docker compose -f compose.yaml -f compose.prod.yaml up --build
```

Accès :
- Frontend (point d’entrée unique) : `http://localhost:8080`

Notes :
- La DB n’est pas exposée sur l’hôte (réseau interne uniquement).
- Le backend n’est pas exposé sur l’hôte : le frontend proxy `/api` vers le backend.
- Le script `db/init.sql` initialise la DB au premier démarrage du volume.

## Prouver la persistance (volume)

1) Démarrer la stack (dev ou prod locale), puis insérer une donnée :

```bash
docker compose exec db psql -U postgres -d evaluation -c "INSERT INTO instructions(message) VALUES ('persist OK');"
```

2) Redémarrer puis relire :

```bash
docker compose restart db
docker compose exec db psql -U postgres -d evaluation -c "SELECT id, message FROM instructions ORDER BY id DESC LIMIT 1;"
```

## Build multi-arch + tags (exemple)

Tags recommandés : `latest`, `vX.Y.Z`, `sha-<commit>`.

```bash
docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/<org>/<image>-backend:latest --push ./backend
docker buildx build --platform linux/amd64,linux/arm64 -t ghcr.io/<org>/<image>-frontend:latest --push ./frontend
```

## Troubleshooting (rapide)

- `docker compose ps` : vérifier l’état et les healthchecks
- `docker compose logs -f backend` : erreurs DB / variables
- `docker compose exec db psql -U postgres -d evaluation` : diagnostiquer la DB


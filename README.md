# Projet Docker (frontend + backend + postgres)

Stack Docker Compose :
- **frontend** : React (Vite) + proxy `/api`
- **backend** : Node.js/Express + PostgreSQL
- **db** : PostgreSQL (init via `db/init.sql`)

## Prérequis
- Docker Desktop (ou Docker Engine) + Docker Compose

## Démarrage rapide

1) Créer le fichier de secret DB **en local** (non versionné) :

```bash
echo "change-moi" > secrets/db_password.txt
```

Sous PowerShell :

```powershell
Set-Content -Path secrets\db_password.txt -Value "change-moi"
```

> Note : `secrets/db_password.txt` est ignoré par Git (voir `secrets/.gitignore`).

## Lancer en développement (hot reload)

```bash
docker compose up --build
```

Accès :
- Frontend : `http://localhost:5173`

## Lancer en “prod locale” (build + nginx)

```bash
docker compose -f compose.yaml -f compose.prod.yaml up --build
```

Accès :
- Frontend : `http://localhost:8080`

## Arrêter

```bash
docker compose down
```

## Notes utiles
- La **DB** n’est pas exposée sur l’hôte (réseau interne).
- Le **backend** n’est pas exposé sur l’hôte : c’est le **frontend** qui appelle `/api` via proxy.
- Endpoint utilisé : `GET /api/instruction`

## Dépannage rapide
- `docker compose ps` : état + healthchecks
- `docker compose logs -f backend` : erreurs DB/variables
- Si tu vois une erreur du type `dockerDesktopLinuxEngine ... pipe ... not found` : Docker Desktop / le moteur Docker n’est pas démarré.


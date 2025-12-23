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

### Volumes & persistance

- Volume nommé : `db_data`
  - Monté sur `/var/lib/postgresql/data` dans le conteneur `db`.
  - Permet de conserver les données PostgreSQL entre les redémarrages.

**Démonstration de persistance** :

1. Lancez la stack : `docker compose up --build`.
2. Créez quelques tâches via le front.
3. Redémarrez la stack :
   ```bash
   docker compose down
   docker compose up
   ```
4. Les tâches doivent toujours être présentes.

---

### Réseaux Docker

- `front_net` : frontend + backend (réseau "exposé").
- `back_net` : backend + base de données (réseau "interne").

La DB **n'est jamais exposée** directement à l'extérieur : elle n'est jointe qu'au réseau `back_net`, et le backend fait le pont entre les deux réseaux.

---

### Healthchecks

- Service `backend` :
  - Expose une route `/health` qui retourne `{ status: "ok" }`.
  - `docker-compose.yaml` définit un `healthcheck` basé sur `wget http://localhost:3000/health`.
  - `depends_on` attend que le backend soit `healthy` avant de lancer certains services.

Vous pouvez vérifier l'état des services avec :

```bash
docker compose ps
```

---

### Builds multi-arch (AMD64 / ARM64)

Les Dockerfiles Back/Front sont compatibles multi-arch.  
Pour construire et pousser des images pour plusieurs architectures (exemple backend) :

```bash
docker buildx create --use --name multiarch-builder
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t ghcr.io/<votre-user>/todo-backend:1.0.0 \
  -f Back/Dockerfile \
  Back \
  --push
```

Même principe pour le frontend avec `Front/Dockerfile`.

---

### Stratégie de versioning / registry

- Exemple de convention de tags :
  - `ghcr.io/<user>/todo-backend:1.0.0`
  - `ghcr.io/<user>/todo-frontend:1.0.0`
  - Tags complémentaires : `latest`, `1.0`, etc.
- Les images sont disponible sur Dockerhub
  - img1 : firefolles/projet-docker-frontend
  - img2 : firefolles/projet-docker-backend

---

### Procédure d’installation rapide (correcteur)

1. Cloner le repo :
   ```bash
   git clone <url-du-repo> mon-projet-docker
   cd mon-projet-docker
   ```
2. Créer le secret DB :
   ```bash
   cp secrets/db_password.txt.example secrets/db_password.txt
   ```
3. (Optionnel) Copier `.env.example` vers `.env` et adapter si besoin.
4. Lancer en mode dev :
   ```bash
   docker compose up --build
   ```
5. Ouvrir le navigateur sur :
   - Frontend : http://localhost
   - API (vérification) : http://localhost:3000/api/tasks

---


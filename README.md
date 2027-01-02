# Class-Assignment-Exam-and-Project-Scheduler
Source code is in `backend/` and `frontend/`.

## Run with Docker Compose

Requirements: Docker Desktop (or Docker Engine) with Compose.

1. Copy `.env.example` to `.env` and set unique values for `DJANGO_SECRET_KEY`,
   `MYSQL_PASSWORD`, and `MYSQL_ROOT_PASSWORD`.
2. From the repository root, build and start the application:

   ```sh
   docker compose up --build
   ```

3. Open `http://localhost:8080`. The Django Admin is available at
   `http://localhost:8080/admin/`.

Compose starts MySQL 8.4 and Django, runs database migrations and collects
admin static files before starting the API. Nginx serves the React app and
proxies `/api/` and `/admin/` to Django. MySQL data is retained in a named
volume when containers stop.

## Local environment files

- The repository-root `.env` is used by Docker Compose; create it from `.env.example`.
- For running Django directly, create `backend/.env` from `backend/.env.example`.
  Leave `DB_NAME` blank to use the local SQLite database.
- The frontend can use `frontend/.env.local` for a custom `VITE_API_URL`.
  Create it from `frontend/.env.example` if needed. Vite variables are public to
  the browser and must not contain secrets.

These `.env` files are local configuration and should not be committed.

To create local demonstration accounts, run:

```sh
docker compose exec -e SAMPLE_PASSWORD='ChooseYourOwnPassword' backend python manage.py load_sample_data
```

Use these sample accounts only for local testing. Stop the containers with
`docker compose down`; `docker compose down -v` also permanently removes the
database volume.
# Installation Guide: Class, Assignment, Exam and Project Scheduler

- Institution: Arba Minch University
- Prepared by: Mihiret Argamo
- Version: 1.0
- Date: December 31, 2026

## 1. Introduction
This guide explains how to run the project on a local computer. The backend uses Django and Django REST Framework. The frontend uses React with Vite.

It is based on the `main` branch at commit `b64ff51`. The backend steps were checked on Linux with SQLite (without the MySQL driver), and the frontend was checked with `npm ci` and `npm run build`. The steps have not yet been tested on Windows or with MySQL.

## 2. System Requirements
- Windows 10 or 11
- Git (includes Git Bash)
- Python 3.12 or newer
- Node.js 22 (22.13 or newer) with npm
- A code editor, such as Visual Studio Code
- Internet connection to download dependencies
- MySQL 8.4 or newer (optional)

## 3. Main Versions
| Component | Version |
|---|---|
| Django | 6.1.4 |
| Django REST Framework | 3.18.3 |
| React | 19.3.1 or a compatible newer version |
| Vite | 8.4.5 or a compatible newer version |

## 4. Get the Project
Open Git Bash:

```bash
git clone https://github.com/Abrahamprov/Class-Assignment-Exam-and-Project-Scheduler.git
cd Class-Assignment-Exam-and-Project-Scheduler
```

## 5. Backend Setup

### 5.1 Create and activate a virtual environment
```bash
cd backend
python -m venv venv
source venv/Scripts/activate
pip install -r requirements.txt
```

### 5.2 Create the environment file
Run this inside `backend`:

```bash
cp .env.example .env
```

Use `backend/.env.example`, not the `.env.example` in the main folder. Leave `DB_NAME` empty to use SQLite.

### 5.3 Create the database tables
```bash
python manage.py migrate
```

### 5.4 Load sample users
Choose your own password in place of `ChooseAPassword`:

```bash
SAMPLE_PASSWORD='ChooseAPassword' python manage.py load_sample_data
```

This creates two sections and eight users, for example `admin1`, `coordinator1`, `instructor1` and `student1`. They all get the password you chose. Use sample users for local testing only.

### 5.5 Start the backend
```bash
python manage.py runserver
```

- API address: `http://127.0.0.1:8000/api/`
- Admin page: `http://127.0.0.1:8000/admin/` (sign in as `admin1`)

The address `http://127.0.0.1:8000/` itself shows "Page not found". This is expected.

## 6. Frontend Setup
Open a second Git Bash window in the project folder:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173/` in a browser.

Note: at the commit above, this address still shows the default Vite start page. The application screens are not yet connected to it.

## 7. Database Configuration
The settings are in `backend/config/settings.py`.

- If `DB_NAME` is empty, the project uses SQLite (`backend/db.sqlite3`).
- If `DB_NAME` is set, the project uses MySQL. Fill in `DB_USER`, `DB_PASSWORD`, `DB_HOST` and `DB_PORT` in `backend/.env`. See `docs/database-setup.md`.

## 8. Security Considerations
- Never commit `.env` files, passwords or secret keys.
- Do not publish the Django `SECRET_KEY`.
- Do not use `DEBUG=True` on a shared or live server.

## 9. Troubleshooting
| Problem | Possible solution |
|---|---|
| `python` is not recognized | Install Python and add it to PATH |
| `npm` is not recognized | Install Node.js and reopen Git Bash |
| `No module named 'django'` | Activate the virtual environment, then run `pip install -r requirements.txt` |
| `Set SAMPLE_PASSWORD first` | Run the full command in section 5.4 |
| Port 8000 is in use | Run `python manage.py runserver 8001` (the frontend must then use the same port) |
| Port 5173 is in use | Close the other frontend server; the backend only accepts port 5173 |

## 10. Conclusion
Keep this guide up to date when the backend, frontend, database or deployment settings change.

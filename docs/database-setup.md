# Database setup

Run all commands in Git Bash.

## 1. Python packages

```bash
cd backend
python -m venv venv
source venv/Scripts/activate
pip install -r requirements.txt
cp -n .env.example .env
```

Never commit `.env`.

## 2. Choose a database

### Option A: SQLite (no MySQL needed)

Leave `DB_NAME` empty in `.env`. Skip to step 3.

### Option B: MySQL 8.4 or newer

Open MySQL as root (for example, in MySQL Command Line Client) and run:

```sql
CREATE DATABASE scheduler CHARACTER SET utf8mb4;
CREATE USER 'scheduler_user'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON scheduler.* TO 'scheduler_user'@'localhost';
```

In `.env`, set `DB_NAME=scheduler` and fill in the other database
values listed there with this user and password.

## 3. Create the tables

```bash
python manage.py migrate
```

## 4. Load sample data

```bash
SAMPLE_PASSWORD='ChooseYourOwn123' python manage.py load_sample_data
```

This loads sections, users, courses, rooms, classes, exams and assignments.

## 5. Check which database is in use

```bash
python manage.py shell -c "from django.db import connection; print(connection.vendor)"
```

It prints `sqlite` or `mysql`.

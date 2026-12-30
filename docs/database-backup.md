# Database backup

Run all commands in Git Bash, from the project root.
Back up once a day, and always before running `migrate`.

Backups contain user data and password hashes. Keep them outside
the project folder and never commit them.

```bash
mkdir -p ~/scheduler-backups
```

## SQLite

Stop the Django server first (Ctrl+C), then run:

```bash
cp backend/db.sqlite3 ~/scheduler-backups/db-$(date +%F-%H%M).sqlite3
```

## MySQL

```bash
mysqldump -u scheduler_user -p --single-transaction --no-tablespaces \
  --result-file="$HOME/scheduler-backups/scheduler-$(date +%F-%H%M).sql" scheduler
```

Type the database password when asked.

If `mysqldump` is not found, add MySQL to the path for this terminal
(change the folder to match your version):

```bash
export PATH="$PATH:/c/Program Files/MySQL/MySQL Server 8.4/bin"
```

## Check the backup

```bash
ls -lh ~/scheduler-backups
```

The new file should be there and its size should not be 0.

## Restore

Restoring replaces current data, so take a new backup first.
Stop the Django server (Ctrl+C) before you start.

### SQLite

```bash
f=$(ls -t ~/scheduler-backups/*.sqlite3 | head -1)
cp "$f" backend/db.sqlite3
```

### MySQL

```bash
f=$(ls -t ~/scheduler-backups/*.sql | head -1)
mysql -u scheduler_user -p scheduler -e "source $(cygpath -m "$f")"
```

## Restore test

This checks a backup without touching your real database.

### SQLite

```bash
f=$(ls -t ~/scheduler-backups/*.sqlite3 | head -1)
python -c "import sqlite3,sys; print(sqlite3.connect(sys.argv[1]).execute('select count(*) from accounts_user').fetchone()[0])" "$f"
```

### MySQL

Each command asks for the MySQL root password.

```bash
f=$(ls -t ~/scheduler-backups/*.sql | head -1)
mysql -u root -p -e "CREATE DATABASE scheduler_restore"
mysql -u root -p scheduler_restore -e "source $(cygpath -m "$f")"
mysql -u root -p -e "SELECT COUNT(*) FROM scheduler_restore.accounts_user"
mysql -u root -p -e "DROP DATABASE scheduler_restore"
```

The count should match the number of users when the backup was made.

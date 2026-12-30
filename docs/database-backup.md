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

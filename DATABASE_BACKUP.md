# Zenin Pharmaceuticals — Database Backup & Recovery Guide

This guide covers backing up and restoring the Hostinger MySQL / MariaDB database (`zenin_pharma`).

## 1. Manual Backup (`mysqldump`)
Run from your Hostinger SSH terminal or local workstation with MySQL client tools:

```bash
mysqldump -h 127.0.0.1 -u <DB_USER> -p --single-transaction --routines --triggers <DB_NAME> | gzip > zenin_backup_$(date +%F_%H%M).sql.gz
```

- Always use `--single-transaction` for InnoDB tables (`users`, `orders`, `payments`, `product_batches`, `audit_logs`) to ensure a consistent point-in-time snapshot without locking reads.
- Store encrypted backups off-server (e.g., private object storage) and **never** commit `.sql` or `.sql.gz` backups to Git.

## 2. Automated Daily Backup (Hostinger Cron)
Configure a daily cron job in Hostinger hPanel (e.g. `0 3 * * *`) using a `~/.my.cnf` credentials file (`chmod 600 ~/.my.cnf`) so passwords are never placed in cron command arguments:

```bash
0 3 * * * /usr/bin/mysqldump --defaults-extra-file=/home/<user>/.my.cnf --single-transaction <DB_NAME> | gzip > /home/<user>/backups/zenin_$(date +\%F).sql.gz
```

Retain at least 30 days of daily backups and prune older files automatically:

```bash
find /home/<user>/backups -name "zenin_*.sql.gz" -mtime +30 -delete
```

## 3. Restore Verification
Test restores periodically against a staging database before relying on a backup:

```bash
gunzip < zenin_backup_YYYY-MM-DD_HHMM.sql.gz | mysql -h 127.0.0.1 -u <DB_USER> -p <STAGING_DB_NAME>
```

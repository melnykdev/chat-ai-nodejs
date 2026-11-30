#!/bin/sh

mkdir -p /backups

while true; do
    DATE=$(date +%Y-%m-%d_%H-%M-%S)

    mongodump --host mongo --port 27017 -u "${MONGO_USER}" -p "${MONGO_PASS}" --authenticationDatabase admin --archive="/backups/backup_${DATE}.gz" --gzip

    if [ $? -eq 0 ]; then
        echo "Backup creat correctament"
    else
        echo "Error al crear el backup"
    fi

    find /backups -type f -mtime +7 -delete

    sleep 86400
done

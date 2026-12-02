#!/usr/bin/env bash
set -e
read -rs -p "Paste PRODUCTION URL, then press Enter: " URL; echo
URL=${URL//\"/}
URL=${URL//-pooler/}
case "$URL" in postgresql://*) ;; *) echo "That is not a postgresql:// URL."; exit 1;; esac
echo "Target host: $(echo "$URL" | sed 's/.*@//; s/?.*//')"
read -r -p "Migrate this database? (yes/no) " ok
[ "$ok" = "yes" ] || { echo "Cancelled."; exit 1; }
DATABASE_URL_UNPOOLED="$URL" npx drizzle-kit migrate

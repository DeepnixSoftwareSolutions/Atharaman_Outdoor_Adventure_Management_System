#!/usr/bin/env bash
set -e

PORT="${PORT:-10000}"

# Configure Apache to listen on Render's injected PORT
sed -ri "s/Listen 80/Listen ${PORT}/g" /etc/apache2/ports.conf
sed -ri "s/:80>/:${PORT}>/g" /etc/apache2/sites-available/000-default.conf

mkdir -p storage/app/public storage/app/private storage/logs \
    storage/framework/cache/data storage/framework/sessions storage/framework/views \
    bootstrap/cache
chown -R www-data:www-data storage bootstrap/cache

php artisan storage:link --force || true
php artisan config:clear

# Run pending migrations safely (never wipes existing data)
php artisan migrate --force

# Optional idempotent seeding (controlled via env vars on Render)
if [ "${SEED_INITIAL_DATA:-false}" = "true" ]; then
    php artisan db:seed --force
fi

if [ "${SEED_SAMPLE_CATALOGUE:-false}" = "true" ]; then
    php artisan db:seed --class=ResearchCatalogueSeeder --force
fi

php artisan config:cache
php artisan route:cache
php artisan view:cache

exec apache2-foreground

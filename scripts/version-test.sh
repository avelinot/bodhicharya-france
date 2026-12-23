#!/bin/sh
# Prépare test.zip : le site construit, fermé aux moteurs de recherche, pour l'adresse de test Hostinger.
# Ne pas utiliser pour le vrai domaine.
set -e
cd "$(dirname "$0")/.."
npm run build
rm -rf dist-test test.zip
cp -r dist dist-test
rm -f dist-test/sitemap*.xml
find dist-test -name '*.html' -exec sed -i -e 's#<link rel="canonical"[^>]*>##' -e 's#<head>#<head><meta name="robots" content="noindex, nofollow">#' {} +
# L'hébergement Agency ignore .htaccess et garde les pages HTML un an en cache.
# Les pages passent donc en PHP, pour envoyer les bons en-têtes et une vraie page 404.
E='<?php header("Cache-Control: no-cache"); header("X-Robots-Tag: noindex, nofollow"); '
find dist-test -name index.html | while read -r f; do
  { printf '%s?>' "$E"; cat "$f"; } > "${f%.html}.php"
  rm "$f"
done
{ printf '%sif (parse_url($_SERVER["REQUEST_URI"], PHP_URL_PATH) !== "/") { http_response_code(404); readfile(__DIR__ . "/404.html"); exit; } ?>' "$E"; cat dist/index.html; } > dist-test/index.php
sed -i -e 's#<link rel="canonical"[^>]*>##' -e 's#<head>#<head><meta name="robots" content="noindex, nofollow">#' dist-test/index.php
cd dist-test && zip -qr ../test.zip .

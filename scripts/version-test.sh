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
cat > dist-test/.htaccess <<'H'
ErrorDocument 404 /404.html
Options -Indexes
<IfModule mod_headers.c>
  Header always set X-Robots-Tag "noindex, nofollow"
</IfModule>
H
cd dist-test && zip -qr ../test.zip .

# Outils de travail (ne pas mettre en ligne)

À utiliser dans un dossier temporaire où le projet est copié sous le nom `b` (puis `npm ci` dans `b`).

- `apercu.config.ts` : à copier dans `b`, puis `npx vite build -c apercu.config.ts`. Résultat dans `b/sortie`.
- `assemble.mjs` : réunit `b/sortie` en un seul fichier `apercu.html`, qui devient « Voir le site.html ».
- `test.mjs` : contrôle l'affichage de `apercu.html` dans Chrome (ordinateur et téléphone).
- `e2e.mjs` : teste le formulaire. Demande PHP 8.3 dans `dlphp`, `nom.php` à côté, et une copie de `b/dist` dans `e/public_html` (dossier `e` neuf à chaque essai).

`site-hostinger.zip` est le contenu de `b/dist` après `npm run build`.

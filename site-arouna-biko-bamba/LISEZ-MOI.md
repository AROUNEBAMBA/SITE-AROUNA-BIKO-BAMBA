# Site officiel d'Arouna Biko Bamba

React, TypeScript, Tailwind CSS et Firebase (Authentication, Firestore, Hosting), sur l'offre gratuite Spark.

## Mise en ligne sur Hostinger Premium

Le formulaire enregistre chaque message et l'envoie par e-mail à arounebamba@gmail.com. Il n'y a ni base à créer, ni case à remplir. Firebase n'est pas nécessaire.

1. hPanel > **Gestionnaire de fichiers** : envoyez `site-hostinger.zip` dans `public_html` et extrayez-le à cet endroit. `index.html` doit se trouver directement dans `public_html`.
2. Envoyez un message depuis le formulaire du site, puis regardez la boîte Gmail et les indésirables.

Une copie de chaque message est gardée dans le dossier `messages-recus`, créé à côté de `public_html` : `messages.txt` se lit directement, `messages.sqlite` est la base de données.

Si les e-mails arrivent dans les indésirables, un mot de passe d'application Google peut être ajouté dans `contact-config.php` (`code_gmail`).

Pour reconstruire le site : `npm install` puis `npm run build`. Le résultat est dans `dist`.

## Variante avec Firebase et espace privé

1. Sur https://console.firebase.google.com, créez un projet en restant sur l'offre gratuite « Spark ».
2. **Firestore Database** : créez la base en mode production.
3. **Authentication** : activez « Adresse e-mail/Mot de passe », puis ajoutez un utilisateur avec votre e-mail et un mot de passe solide. Copiez son identifiant (UID).
4. **Firestore Database** : créez la collection `admins`, avec un document dont l'identifiant est cet UID. Ajoutez un champ quelconque, par exemple `role` = `admin`. C'est ce document qui vous donne le droit de modifier le site.
5. **Paramètres du projet > Vos applications** : ajoutez une application Web et notez sa configuration.
6. Copiez `.env.example` sous le nom `.env` et remplissez-le :
   - `VITE_FIREBASE_API_KEY` : apiKey
   - `VITE_FIREBASE_AUTH_DOMAIN` : authDomain
   - `VITE_FIREBASE_PROJECT_ID` : projectId
   - `VITE_FIREBASE_APP_ID` : appId
   - `VITE_SITE_URL` : l'adresse du site, par exemple https://mon-projet.web.app
7. Avec Node.js 22 ou plus récent, dans ce dossier :

```
npm install
npx firebase-tools login
npx firebase-tools use VOTRE_PROJECT_ID
npm run deployer
```

Cette dernière commande publie le site **et** les règles de sécurité. Sans ces règles, l'espace privé ne fonctionne pas.

## Utilisation

Le site tient en deux pages : l'animation, puis profil et contact. Les boutons « Mes réalisations », « Mon parcours » et « Télécharger mon CV » apparaissent dès que vous remplissez ces rubriques, et s'ouvrent par-dessus la page.

- Espace privé : ajoutez `/admin` à l'adresse du site.
- Messages : ils arrivent par e-mail et dans le dossier `messages-recus`. La rubrique « Messages » de l'espace privé ne les reçoit pas.
- Textes, réalisations, photos, CV et coordonnées se modifient sans toucher au code.

## À vérifier après la mise en ligne

1. Envoyez un message depuis le formulaire et retrouvez-le dans votre boîte mail.
2. Ouvrez `/admin` en navigation privée : seule la connexion doit s'afficher.
3. Modifiez un texte et rechargez le site.
4. Déclarez le site dans Google Search Console et envoyez `sitemap.xml`.

## Bon à savoir

- Firebase Storage exige maintenant la formule Blaze (carte bancaire). Les photos, réduites automatiquement, et le CV (5 Mo maximum) sont donc rangés dans Firestore.
- Le formulaire est protégé par un champ piège, un délai et une limite de 5 messages par heure et par connexion.
- Les textes lus par Google avant le chargement viennent de `src/contenu-defaut.ts`.
- Version anglaise : la structure accepte `contenu/en`. Il restera à traduire les textes et à ajouter le choix de langue.
- Les trois couleurs (#03203D, #639CC5, #EB2F33) se changent en haut de `src/index.css`.
- `apercu/` construit une version de démonstration sans base de données.
- `tests/` contient une fausse base réservée aux essais. Le site publié ne l'utilise pas.
- L'ouverture animée se règle dans `src/composants/Scene.tsx` (images, couleurs, légendes, durée). Les images sont dans `src/images/`. Avant la mise en ligne, vérifiez que vous avez le droit d'utiliser chaque image, surtout `reunion.webp`.

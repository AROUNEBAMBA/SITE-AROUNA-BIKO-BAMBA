// Prépare la version à partager sur GitHub Pages (branche gh-pages) : node pages-github.mjs apercu.html partage.jpg dossier
import fs from 'node:fs';
const [, , apercu, image, sortie] = process.argv;
const url = 'https://arounebamba.github.io/SITE-AROUNA-BIKO-BAMBA/';
const titre = 'Arouna Biko Bamba | Création de sites web, communication et marketing digital';
const desc = 'Création de sites web à Abidjan, en France et à l’international par Arouna Biko Bamba, fondateur de Taureau Communication.';
// noindex : Google ne doit retenir que le futur nom de domaine.
const tete = `<title>${titre}</title>
<meta name="description" content="${desc}"><meta name="robots" content="noindex">
<meta property="og:type" content="website"><meta property="og:title" content="${titre}"><meta property="og:description" content="${desc}"><meta property="og:url" content="${url}">
<meta property="og:image" content="${url}partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">`;
const html = fs.readFileSync(apercu, 'utf8').replace(/<title>.*?<\/title>/, () => tete).replace(/<meta name="claude:search"[^>]*>\n?/, '');
fs.writeFileSync(`${sortie}/index.html`, html);
fs.copyFileSync(image, `${sortie}/partage.jpg`);
fs.writeFileSync(`${sortie}/.nojekyll`, '');

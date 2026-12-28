// Écrit le contenu du site dans la page HTML : Google lit le texte sans attendre JavaScript.
import { readFileSync, rmSync, writeFileSync } from 'node:fs';
import { loadEnv } from 'vite';
const { NOM, TITRE, DESCRIPTION, MOTS_CLES, rendre } = await import('../.rendu/entree-serveur.js');
const env = loadEnv('production', process.cwd(), 'VITE_');
const site = (env.VITE_SITE_URL || (env.VITE_FIREBASE_PROJECT_ID ? `https://${env.VITE_FIREBASE_PROJECT_ID}.web.app` : 'http://localhost')).replace(/\/$/, '');
if (site === 'http://localhost') console.warn('Attention : VITE_SITE_URL est vide, les adresses pour Google ne sont pas écrites.');
const connu = site !== 'http://localhost';
const base = readFileSync('dist/index.html', 'utf8');
const ech = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const page = (titre, desc, tete, corps = '') => base
  .replace(/<title>.*?<\/title>/, () => `<title>${ech(titre)}</title>`)
  .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${ech(desc)}">`)
  .replace('<!--entete-->', () => tete).replace('<div id="racine"></div>', () => `<div id="racine">${corps}</div>`);
{
  const url = `${site}/`;
  const personne = { '@context': 'https://schema.org', '@type': 'Person', name: NOM, alternateName: ['Arouna Bamba', 'Arouna Biko'], url: `${site}/`, image: `${site}/partage.jpg`, jobTitle: 'Fondateur de Taureau Communication', worksFor: { '@type': 'Organization', name: 'Taureau Communication', founder: { '@type': 'Person', name: NOM } }, makesOffer: ['Création de sites web', 'Boutiques en ligne', 'Communication numérique', 'Marketing digital', 'Communication UGC', 'Publicité d’entreprise'].map((name) => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name, areaServed: ['Abidjan', 'Côte d’Ivoire', 'France', 'International'] } })), knowsAbout: ['Création de sites web', 'Communication', 'Marketing digital', 'Marketing management', 'Gestion de projets', 'Audiovisuel'] };
  if (!connu) { delete personne.url; delete personne.image; }
  const tete = `${connu ? `<link rel="canonical" href="${url}">` : ''}
<meta name="keywords" content="${ech(MOTS_CLES.join(', '))}">
<meta property="og:type" content="website"><meta property="og:locale" content="fr_FR"><meta property="og:site_name" content="AROUNA BIKO BAMBA, Site officiel">
<meta property="og:title" content="${ech(TITRE)}"><meta property="og:description" content="${ech(DESCRIPTION)}">${connu ? `<meta property="og:url" content="${url}">` : ''}
${connu ? `<meta property="og:image" content="${site}/partage.jpg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">` : ''}<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify(personne)}</script>`;
  writeFileSync('dist/index.html', page(TITRE, DESCRIPTION, tete, rendre('/')));
}
const noindex = '<meta name="robots" content="noindex, nofollow">';
writeFileSync('dist/admin.html', page('Espace privé', 'Espace privé', noindex));
writeFileSync('dist/404.html', page('Page introuvable', 'Page introuvable', noindex));
writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nDisallow: /admin\n${connu ? `\nSitemap: ${site}/sitemap.xml\n` : ''}`);
if (connu) writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${site}/</loc></url>\n</urlset>\n`);
rmSync('.rendu', { recursive: true, force: true });
console.log(`Site écrit pour ${site}`);

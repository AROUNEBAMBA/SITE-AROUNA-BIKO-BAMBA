import type { Contenu, Langue } from './types';

const fr: Contenu = {
  surtitre: 'Fondateur de Taureau Communication',
  accroche: 'Le marketing au service des idées, de la stratégie et de l’innovation.',
  presentation: 'Diplômé en Marketing Management, je suis spécialiste de la communication, du marketing digital et de la création de sites web.',
  aProposIntro: 'Professionnel des médias et du numérique, je développe une approche transversale associant stratégie marketing, créativité, communication et innovation technologique.',
  aPropos: 'Mes domaines d’intervention couvrent la conception de stratégies de communication, le développement de projets marketing, la création de contenus, ainsi que la conception et la réalisation de sites web.',
  ambition: 'Mon ambition est de mettre l’expertise marketing et les outils numériques au service du développement des entreprises, des marques et des organisations.',
  expertises: [
    { titre: 'Marketing management', texte: 'Stratégie, analyse, positionnement et valorisation des marques.' },
    { titre: 'Communication', texte: 'Communication institutionnelle, d’entreprise et conception de campagnes.' },
    { titre: 'Création web', texte: 'Sites vitrines, sites professionnels et plateformes numériques.' },
    { titre: 'Marketing digital', texte: 'Visibilité en ligne, réseaux sociaux et création de contenus.' },
    { titre: 'UGC et publicité', texte: 'Communication UGC et publicité d’entreprise : des vidéos authentiques qui donnent envie d’acheter.' },
    { titre: 'Gestion de projets', texte: 'Planification, coordination et suivi de projets de communication.' },
    { titre: 'Médias et audiovisuel', texte: 'Projets médiatiques, conception audiovisuelle et réalisation.' },
  ],
  parcours: {
    diplomes: [{ date: '', titre: 'Diplômé en Marketing Management', detail: '' }],
    formations: [], experiences: [], certifications: [], competences: [],
  },
  contactTitre: 'Donnons vie à de nouvelles perspectives.',
  email: 'arounebamba@gmail.com', telephones: '+225 07 47 10 97 02\n+33 6 17 86 02 12', whatsapp: '+225 07 47 10 97 02', linkedin: '', reseaux: [], portraitId: '', cv: null,
};

/** Pour ajouter l'anglais : traduire l'objet, puis enregistrer dans contenu/en. */
export const contenuDefaut: Partial<Record<Langue, Contenu>> & { fr: Contenu } = { fr };

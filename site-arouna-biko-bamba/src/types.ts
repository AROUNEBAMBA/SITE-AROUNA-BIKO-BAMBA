export type Langue = 'fr' | 'en';
export interface Expertise { titre: string; texte: string }
export interface Etape { date: string; titre: string; detail: string }
export const RUBRIQUES = ['diplomes', 'formations', 'experiences', 'certifications', 'competences'] as const;
export type Rubrique = (typeof RUBRIQUES)[number];
export interface Lien { nom: string; url: string }
export interface Fichier { id: string; nom: string; type: string; parts: number }
export interface Contenu {
  surtitre: string; accroche: string; presentation: string;
  aProposIntro: string; aPropos: string; ambition: string;
  expertises: Expertise[];
  parcours: Record<Rubrique, Etape[]>;
  contactTitre: string; email: string; telephones: string; whatsapp: string; linkedin: string; reseaux: Lien[];
  portraitId: string;
  cv: Fichier | null;
}
export const CATEGORIES = ['Communication', 'Marketing', 'Web', 'Branding', 'Audiovisuel', 'Numérique'] as const;
export interface Projet {
  id: string; titre: string; categorie: string; couvertureId: string; imageIds: string[];
  description: string; role: string; date: string; lien: string;
}
export interface NouveauMessage { nom: string; email: string; organisation: string; objet: string; message: string }
export interface Message extends NouveauMessage { id: string; lu: boolean; recuLe: Date | null }
export const NOMS_RUBRIQUES: Record<Rubrique, string> = { diplomes: 'Diplômes', formations: 'Formations', experiences: 'Expériences professionnelles', certifications: 'Certifications', competences: 'Compétences techniques' };

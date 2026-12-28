import { collection, doc, getDoc, getDocs, getFirestore } from 'firebase/firestore/lite';
import type { Contenu, Fichier, Langue, Projet } from '../types';
import { application } from './application';

const db = getFirestore(application);

export async function lireContenu(langue: Langue): Promise<Partial<Contenu> | null> {
  const d = await getDoc(doc(db, 'contenu', langue));
  return d.exists() ? (d.data() as Partial<Contenu>) : null;
}
export async function lireProjets(): Promise<Projet[]> {
  const s = await getDocs(collection(db, 'realisations'));
  return s.docs.map((d) => ({ ...(d.data() as Omit<Projet, 'id'>), id: d.id })).sort((a, b) => b.date.localeCompare(a.date));
}
export async function lireMedia(id: string): Promise<string> {
  const d = await getDoc(doc(db, 'medias', id));
  if (!d.exists()) throw new Error('Image introuvable');
  return d.data().data as string;
}
export async function lireFichier(f: Fichier): Promise<Blob> {
  const parts = await Promise.all(Array.from({ length: f.parts }, (_, i) => getDoc(doc(db, 'fichiers', `${f.id}-${i}`))));
  if (parts.some((p) => !p.exists())) throw new Error('Fichier incomplet');
  const brut = atob(parts.map((p) => p.data()!.data as string).join(''));
  return new Blob([Uint8Array.from(brut, (c) => c.charCodeAt(0))], { type: f.type });
}

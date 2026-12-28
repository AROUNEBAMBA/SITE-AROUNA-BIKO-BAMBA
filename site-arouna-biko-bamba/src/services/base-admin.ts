import { getAuth, onAuthStateChanged, sendPasswordResetEmail, signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { addDoc, collection, deleteDoc, doc, getDoc, getFirestore, onSnapshot, orderBy, query, setDoc, updateDoc, type Timestamp } from 'firebase/firestore';
import type { Contenu, Fichier, Langue, Message, Projet } from '../types';
import { application } from './application';

const auth = getAuth(application);
const db = getFirestore(application);
auth.languageCode = 'fr';

export type Session = { etat: 'deconnecte' } | { etat: 'refuse' | 'admin'; email: string; uid: string };

export function suivreSession(cb: (s: Session) => void): () => void {
  return onAuthStateChanged(auth, async (u) => {
    if (!u) return cb({ etat: 'deconnecte' });
    const infos = { email: u.email ?? '', uid: u.uid };
    try {
      const d = await getDoc(doc(db, 'admins', u.uid));
      cb({ etat: d.exists() ? 'admin' : 'refuse', ...infos });
    } catch { cb({ etat: 'refuse', ...infos }); }
  });
}
export const connexion = async (email: string, motDePasse: string) => { await signInWithEmailAndPassword(auth, email, motDePasse); };
export const deconnexion = () => signOut(auth);
export const motDePasseOublie = (email: string) => sendPasswordResetEmail(auth, email);

export const enregistrerContenu = (langue: Langue, c: Contenu) => setDoc(doc(db, 'contenu', langue), c);
export async function enregistrerProjet({ id, ...p }: Projet): Promise<string> {
  if (id) { await setDoc(doc(db, 'realisations', id), p); return id; }
  return (await addDoc(collection(db, 'realisations'), p)).id;
}
export const supprimerProjet = (id: string) => deleteDoc(doc(db, 'realisations', id));

export const ajouterMedia = async (data: string) => (await addDoc(collection(db, 'medias'), { data })).id;
export const supprimerMedia = (id: string) => deleteDoc(doc(db, 'medias', id));

const TAILLE_PART = 900_000; // un document Firestore ne peut pas dépasser 1 Mio
export async function ajouterFichier(f: File): Promise<Fichier> {
  const url = await new Promise<string>((ok, ko) => {
    const r = new FileReader(); r.onload = () => ok(r.result as string); r.onerror = () => ko(r.error); r.readAsDataURL(f);
  });
  const data = url.slice(url.indexOf(',') + 1);
  const id = crypto.randomUUID();
  const parts = Math.ceil(data.length / TAILLE_PART);
  for (let i = 0; i < parts; i++) await setDoc(doc(db, 'fichiers', `${id}-${i}`), { data: data.slice(i * TAILLE_PART, (i + 1) * TAILLE_PART) });
  return { id, nom: f.name, type: f.type || 'application/pdf', parts };
}
export async function supprimerFichier(f: Fichier): Promise<void> {
  await Promise.all(Array.from({ length: f.parts }, (_, i) => deleteDoc(doc(db, 'fichiers', `${f.id}-${i}`))));
}

export function suivreMessages(cb: (m: Message[]) => void, erreur: (e: Error) => void): () => void {
  return onSnapshot(query(collection(db, 'messages'), orderBy('recuLe', 'desc')), (s) =>
    cb(s.docs.map((d) => { const x = d.data(); return { ...x, id: d.id, recuLe: (x.recuLe as Timestamp | null)?.toDate() ?? null } as Message; })), erreur);
}
export const marquerLu = (id: string, lu: boolean) => updateDoc(doc(db, 'messages', id), { lu });
export const supprimerMessage = (id: string) => deleteDoc(doc(db, 'messages', id));

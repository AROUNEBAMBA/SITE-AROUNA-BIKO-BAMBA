import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { contenuDefaut } from './contenu-defaut';
import { baseConfiguree } from './services/config';
import type { Contenu, Langue, Projet } from './types';

interface Donnees { langue: Langue; contenu: Contenu; projets: Projet[]; pret: boolean; echec: boolean; recharger: () => Promise<void> }
const Ctx = createContext<Donnees>(null!);
export const useDonnees = () => useContext(Ctx);
export const chargerBase = () => import('./services/base-publique');

export function FournisseurDonnees({ children }: { children: ReactNode }) {
  const langue: Langue = 'fr';
  const base = contenuDefaut[langue] ?? contenuDefaut.fr;
  const [contenu, setContenu] = useState<Contenu>(base);
  const [projets, setProjets] = useState<Projet[]>([]);
  const [pret, setPret] = useState(!baseConfiguree);
  const [echec, setEchec] = useState(false);
  const recharger = useCallback(async () => {
    if (!baseConfiguree) return;
    const b = await chargerBase();
    const [c, p] = await Promise.all([b.lireContenu(langue), b.lireProjets()]);
    setContenu({ ...base, ...c }); setProjets(p); setPret(true); setEchec(false);
  }, [base]);
  useEffect(() => { recharger().catch((e) => { console.error(e); setPret(true); setEchec(true); }); }, [recharger]);
  return <Ctx.Provider value={{ langue, contenu, projets, pret, echec, recharger }}>{children}</Ctx.Provider>;
}

import { useState, type FormEvent } from 'react';
import { ImageMedia } from '../composants/ImageMedia';
import { useDonnees } from '../donnees';
import { lienSur, moisLisible } from '../dates';
import { ajouterMedia, enregistrerProjet, supprimerMedia, supprimerProjet } from '../services/base-admin';
import { CATEGORIES, type Projet } from '../types';
import { Champ, ChoixImage, preparerImage, Supprimer } from './outils';

const VIDE: Projet = { id: '', titre: '', categorie: CATEGORIES[0], couvertureId: '', imageIds: [], description: '', role: '', date: '', lien: '' };
export function Projets() {
  const { projets, recharger } = useDonnees();
  const [edition, setEdition] = useState<Projet | null>(null);
  const [etat, setEtat] = useState('');

  async function supprimer(p: Projet) {
    try {
      await supprimerProjet(p.id);
      await Promise.allSettled([p.couvertureId, ...p.imageIds].filter(Boolean).map(supprimerMedia));
      await recharger(); setEtat('Réalisation supprimée.');
    } catch (e) { console.error(e); setEtat('La suppression a échoué. Réessayez.'); }
  }
  if (edition) return <Formulaire depart={edition} fermer={(m) => { setEdition(null); setEtat(m); }} />;
  return (
    <div>
      <button type="button" className="btn" onClick={() => { setEtat(''); setEdition(VIDE); }}>Ajouter une réalisation</button>
      {etat && <p role="status" className="mt-5 bg-fond p-4">{etat}</p>}
      {!projets.length && <p className="mt-6 max-w-[520px] text-texte">La partie « Réalisations » apparaîtra sur le site dès votre premier projet.</p>}
      <ul className="mt-8 flex flex-col gap-6">
        {projets.map((p) => (
          <li key={p.id} className="grid items-center gap-x-6 gap-y-3 sm:grid-cols-[140px_1fr_auto]">
            <ImageMedia id={p.couvertureId} alt="" className="aspect-[4/3] w-[140px]" />
            <div><p className="titre text-2xl leading-tight">{p.titre}</p><p className="text-base text-discret">{[p.categorie, moisLisible(p.date)].filter(Boolean).join(' · ')}</p></div>
            <div className="flex flex-wrap items-center gap-5"><button type="button" className="btn btn-clair" onClick={() => { setEtat(''); setEdition(p); }}>Modifier</button><Supprimer quoi="" action={() => supprimer(p)} /></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Formulaire({ depart, fermer }: { depart: Projet; fermer: (message: string) => void }) {
  const { recharger } = useDonnees();
  const [p, setP] = useState(depart);
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  const maj = <K extends keyof Projet>(k: K, v: Projet[K]) => setP((x) => ({ ...x, [k]: v }));

  async function valider(e: FormEvent) {
    e.preventDefault(); setErreur('');
    if (!p.titre.trim()) return setErreur('Donnez un titre à la réalisation.');
    if (p.lien && !lienSur(p.lien)) return setErreur('Le lien doit commencer par https://');
    if (p.date && !/^\d{4}-(0[1-9]|1[0-2])$/.test(p.date)) return setErreur('Écrivez la date sous la forme 2026-05.');
    setOccupe(true);
    const nouveaux: string[] = [];
    const ranger = async (v: string) => { if (!v.startsWith('data:')) return v; const id = await ajouterMedia(v); nouveaux.push(id); return id; };
    try {
      const couvertureId = await ranger(p.couvertureId);
      const imageIds: string[] = [];
      for (const i of p.imageIds) imageIds.push(await ranger(i));
      await enregistrerProjet({ ...p, titre: p.titre.trim(), couvertureId, imageIds });
      const garde = [couvertureId, ...imageIds];
      await Promise.allSettled([depart.couvertureId, ...depart.imageIds].filter((i) => i && !garde.includes(i)).map(supprimerMedia));
      await recharger(); fermer('Réalisation enregistrée. Elle est visible sur le site.');
    } catch (x) {
      console.error(x); await Promise.allSettled(nouveaux.map(supprimerMedia));
      setOccupe(false); setErreur('L’enregistrement a échoué. Vos informations sont toujours là, réessayez.');
    }
  }
  return (
    <form onSubmit={valider} className="flex max-w-[760px] flex-col gap-7">
      <h2 className="text-[32px] leading-tight">{depart.id ? 'Modifier la réalisation' : 'Nouvelle réalisation'}</h2>
      <Champ nom="Titre" valeur={p.titre} changer={(v) => maj('titre', v)} requis />
      <div className="grid gap-6 sm:grid-cols-2">
        <label className="etiquette">Catégorie<select className="champ" value={p.categorie} onChange={(e) => maj('categorie', e.target.value)}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <Champ nom="Mois de réalisation" type="month" valeur={p.date} changer={(v) => maj('date', v)} />
      </div>
      <Champ nom="Mon rôle dans le projet" valeur={p.role} changer={(v) => maj('role', v)} />
      <Champ nom="Description" lignes={7} valeur={p.description} changer={(v) => maj('description', v)} />
      <Champ nom="Lien externe (facultatif)" type="url" valeur={p.lien} changer={(v) => maj('lien', v.trim())} />
      <ChoixImage nom="Image de couverture" image={p.couvertureId} changer={(v) => maj('couvertureId', v)} />
      <div>
        <p className="etiquette mb-3">Images complémentaires</p>
        <div className="mb-4 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {p.imageIds.map((i, n) => <div key={i.slice(-60) + n}>{i.startsWith('data:') ? <img src={i} alt="" className="aspect-[4/3] w-full object-cover" /> : <ImageMedia id={i} alt="" className="aspect-[4/3] w-full" />}<button type="button" className="lien text-base" onClick={() => maj('imageIds', p.imageIds.filter((_, k) => k !== n))}>Retirer</button></div>)}
        </div>
        <label className="btn btn-clair cursor-pointer focus-within:outline-2">Ajouter des images<input type="file" accept="image/*" multiple className="sr-only" onChange={async (e) => {
          const cible = e.currentTarget; const fichiers = [...(cible.files ?? [])]; cible.value = ''; setErreur('');
          for (const f of fichiers) try { const u = await preparerImage(f); setP((x) => ({ ...x, imageIds: [...x.imageIds, u] })); } catch (x) { setErreur(`${f.name} : ${(x as Error).message}`); }
        }} /></label>
      </div>
      {erreur && <p role="alert" className="bg-fond p-4">{erreur}</p>}
      <div className="flex flex-wrap gap-4"><button className="btn" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</button><button type="button" className="lien" disabled={occupe} onClick={() => fermer('')}>Annuler</button></div>
    </form>
  );
}

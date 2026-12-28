import { useState, type FormEvent } from 'react';
import { lienSur } from '../dates';
import { useDonnees } from '../donnees';
import { ajouterFichier, ajouterMedia, enregistrerContenu, supprimerFichier, supprimerMedia } from '../services/base-admin';
import { NOMS_RUBRIQUES, RUBRIQUES, type Contenu, type Etape, type Rubrique } from '../types';
import portrait from '../images/portrait.webp';
import { Bloc, Champ, ChoixImage } from './outils';

export type Volet = 'textes' | 'parcours' | 'coordonnees';
type CleTexte = { [K in keyof Contenu]: Contenu[K] extends string ? K : never }[keyof Contenu];

export function Contenus({ volet }: { volet: Volet }) {
  const { contenu, langue, recharger } = useDonnees();
  const [c, setC] = useState(contenu);
  const [cv, setCv] = useState<File | null>(null);
  const [etat, setEtat] = useState('');
  const [occupe, setOccupe] = useState(false);
  const maj = <K extends keyof Contenu>(k: K, v: Contenu[K]) => { setEtat(''); setC((x) => ({ ...x, [k]: v })); };
  const texte = (k: CleTexte, nom: string, lignes?: number, aide?: string) => <Champ nom={nom} aide={aide} lignes={lignes} valeur={c[k]} changer={(v) => maj(k, v)} />;
  const majEtapes = (r: Rubrique, l: Etape[]) => maj('parcours', { ...c.parcours, [r]: l });

  async function valider(e: FormEvent) {
    e.preventDefault(); setEtat('');
    if ([c.linkedin, ...c.reseaux.map((r) => r.url)].some((u) => u && !lienSur(u))) return setEtat('Chaque lien doit commencer par https://');
    setOccupe(true);
    try {
      const n = { ...c, reseaux: c.reseaux.filter((r) => r.nom && r.url) };
      n.parcours = Object.fromEntries(RUBRIQUES.map((r) => [r, c.parcours[r].filter((x) => x.titre.trim())])) as Contenu['parcours'];
      if (n.portraitId.startsWith('data:')) n.portraitId = await ajouterMedia(n.portraitId);
      if (cv) n.cv = await ajouterFichier(cv);
      await enregistrerContenu(langue, n);
      // Les anciens fichiers ne sont effacés qu'une fois les nouveaux enregistrés.
      const anciens = [contenu.portraitId].filter((i) => i && i !== n.portraitId);
      await Promise.allSettled([...anciens.map(supprimerMedia), ...(contenu.cv && contenu.cv.id !== n.cv?.id ? [supprimerFichier(contenu.cv)] : [])]);
      setC(n); setCv(null); await recharger(); setEtat('Modifications enregistrées. Elles sont visibles sur le site.');
    } catch (x) { console.error(x); setEtat('L’enregistrement a échoué. Vos modifications sont toujours là, réessayez.'); }
    setOccupe(false);
  }
  return (
    <form onSubmit={valider} className="flex max-w-[820px] flex-col gap-14">
      {volet === 'textes' && <>
        <Bloc titre="Accueil">{texte('surtitre', 'Titre professionnel')}{texte('accroche', 'Grande phrase sur fond rouge (page 2)', 2)}{texte('presentation', 'Présentation', 3)}</Bloc>
        <Bloc titre="Profil">{texte('aProposIntro', 'Phrase d’introduction', 3)}{texte('aPropos', 'Texte', 11, 'Laissez une ligne vide entre deux paragraphes.')}{texte('ambition', 'Mon ambition', 4)}</Bloc>
        <Bloc titre="Expertises">{c.expertises.map((x, i) => {
          const m = (k: keyof typeof x, v: string) => maj('expertises', c.expertises.map((y, j) => (j === i ? { ...y, [k]: v } : y)));
          return <div key={i} className="flex flex-col gap-4 bg-fond p-5"><Champ nom={`Expertise ${i + 1}`} valeur={x.titre} changer={(v) => m('titre', v)} /><Champ nom="Texte" lignes={3} valeur={x.texte} changer={(v) => m('texte', v)} /></div>;
        })}</Bloc>
      </>}
      {volet === 'parcours' && <>
        <Bloc titre="Mon CV">
          <p className="text-texte">{cv ? `Nouveau fichier : ${cv.name}` : c.cv ? `Fichier en ligne : ${c.cv.nom}` : 'Aucun CV pour l’instant. Le bouton de téléchargement apparaîtra sur le site dès que vous en ajouterez un.'}</p>
          <div className="flex flex-wrap gap-4"><label className="btn btn-clair cursor-pointer focus-within:outline-2">{c.cv ? 'Remplacer le CV' : 'Ajouter mon CV'}<input type="file" accept="application/pdf" className="sr-only" onChange={(e) => {
            const f = e.target.files?.[0]; e.target.value = ''; if (!f) return;
            if (f.type !== 'application/pdf') return setEtat('Le CV doit être un fichier PDF.');
            if (f.size > 5_000_000) return setEtat('Le CV doit faire moins de 5 Mo.');
            setEtat(''); setCv(f);
          }} /></label>{(c.cv || cv) && <button type="button" className="lien" onClick={() => { setCv(null); maj('cv', null); }}>Retirer le CV</button>}</div>
        </Bloc>
        {RUBRIQUES.map((r) => <Bloc key={r} titre={NOMS_RUBRIQUES[r]}>
          {c.parcours[r].map((x, i) => {
            const m = (k: keyof Etape, v: string) => majEtapes(r, c.parcours[r].map((y, j) => (j === i ? { ...y, [k]: v } : y)));
            return <div key={i} className="flex flex-col gap-4 bg-fond p-5"><Champ nom="Date ou période" valeur={x.date} changer={(v) => m('date', v)} /><Champ nom="Intitulé" valeur={x.titre} changer={(v) => m('titre', v)} /><Champ nom="Établissement, organisation ou précisions" lignes={2} valeur={x.detail} changer={(v) => m('detail', v)} /><button type="button" className="lien self-start text-base" onClick={() => majEtapes(r, c.parcours[r].filter((_, j) => j !== i))}>Retirer cette ligne</button></div>;
          })}
          <button type="button" className="btn btn-clair self-start" onClick={() => majEtapes(r, [...c.parcours[r], { date: '', titre: '', detail: '' }])}>Ajouter une ligne</button>
        </Bloc>)}
      </>}
      {volet === 'coordonnees' && <>
        <Bloc titre="Ma photo"><p className="text-texte">Pour garder le fond bleu, choisissez une photo PNG au fond transparent.</p><ChoixImage nom="Portrait" image={c.portraitId} secours={portrait} changer={(v) => maj('portraitId', v)} /></Bloc>
        <Bloc titre="Contact">{texte('contactTitre', 'Titre')}<Champ nom="Adresse e-mail professionnelle" type="email" valeur={c.email} changer={(v) => maj('email', v.trim())} />{texte('telephones', 'Numéros de téléphone', 3, 'Un numéro par ligne.')}{texte('whatsapp', 'Numéro WhatsApp', undefined, 'Avec l’indicatif du pays, par exemple +225.')}<Champ nom="Lien LinkedIn" type="url" valeur={c.linkedin} changer={(v) => maj('linkedin', v.trim())} /></Bloc>
        <Bloc titre="Autres réseaux">
          {c.reseaux.map((x, i) => { const m = (k: keyof typeof x, v: string) => maj('reseaux', c.reseaux.map((y, j) => (j === i ? { ...y, [k]: v } : y))); return <div key={i} className="flex flex-col gap-4 bg-fond p-5"><Champ nom="Nom du réseau" valeur={x.nom} changer={(v) => m('nom', v)} /><Champ nom="Lien" type="url" valeur={x.url} changer={(v) => m('url', v.trim())} /><button type="button" className="lien self-start text-base" onClick={() => maj('reseaux', c.reseaux.filter((_, j) => j !== i))}>Retirer ce réseau</button></div>; })}
          <button type="button" className="btn btn-clair self-start" onClick={() => maj('reseaux', [...c.reseaux, { nom: '', url: '' }])}>Ajouter un réseau</button>
        </Bloc>
      </>}
      <div className="sticky bottom-0 -mx-1 flex flex-wrap items-center gap-x-6 gap-y-2 bg-white px-1 py-4"><button className="btn" disabled={occupe}>{occupe ? 'Enregistrement…' : 'Enregistrer'}</button>{etat && <p role="status" className="text-base">{etat}</p>}</div>
    </form>
  );
}

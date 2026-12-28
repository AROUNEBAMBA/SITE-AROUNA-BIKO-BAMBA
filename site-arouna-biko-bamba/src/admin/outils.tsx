import { useEffect, useState, type ReactNode } from 'react';
import { ImageMedia } from '../composants/ImageMedia';

/** Réduit une photo pour qu'elle tienne dans un document de la base (1 Mio maximum). */
export async function preparerImage(f: File, fond = '#ffffff'): Promise<string> {
  let image: ImageBitmap;
  try { image = await createImageBitmap(f); } catch { throw new Error('Cette image ne peut pas être lue. Utilisez un fichier JPG, PNG ou WebP.'); }
  const toile = document.createElement('canvas');
  for (const cote of [1800, 1400, 1000]) {
    const k = Math.min(1, cote / Math.max(image.width, image.height));
    toile.width = Math.round(image.width * k); toile.height = Math.round(image.height * k);
    const ctx = toile.getContext('2d')!;
    ctx.fillStyle = fond; ctx.fillRect(0, 0, toile.width, toile.height);
    ctx.drawImage(image, 0, 0, toile.width, toile.height);
    for (const q of [0.86, 0.75, 0.6]) {
      const url = toile.toDataURL('image/jpeg', q);
      if (url.length < 900_000) return url;
    }
  }
  throw new Error('Cette image est trop lourde.');
}

export function Champ({ nom, valeur, changer, lignes, type = 'text', aide, requis }: { nom: string; valeur: string; changer: (v: string) => void; lignes?: number; type?: string; aide?: string; requis?: boolean }) {
  return (
    <label className="etiquette">{nom}{aide && <span className="block text-sm font-normal text-discret">{aide}</span>}
      {lignes ? <textarea className="champ resize-y" rows={lignes} value={valeur} required={requis} onChange={(e) => changer(e.target.value)} />
        : <input className="champ" type={type} value={valeur} required={requis} onChange={(e) => changer(e.target.value)} />}
    </label>
  );
}

/** « image » est soit l'identifiant d'une image de la base, soit une nouvelle image (data:). */
export function ChoixImage({ nom, image, secours, changer }: { nom: string; image: string; secours?: string; changer: (v: string) => void }) {
  const [erreur, setErreur] = useState('');
  const [occupe, setOccupe] = useState(false);
  return (
    <div>
      <p className="etiquette mb-2">{nom}</p>
      {image.startsWith('data:') ? <img src={image} alt="" className="aspect-[4/3] w-full max-w-[320px] object-cover" /> : <ImageMedia id={image} secours={secours} alt={nom} className="bg-ciel object-top aspect-[4/3] w-full max-w-[320px]" />}
      <div className="mt-3 flex flex-wrap gap-3">
        <label className="btn btn-clair cursor-pointer focus-within:outline-2">{occupe ? 'Préparation…' : 'Choisir une photo'}
          <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
            const cible = e.currentTarget; const f = cible.files?.[0]; if (!f) return;
            setErreur(''); setOccupe(true);
            try { changer(await preparerImage(f, secours ? '#639cc5' : undefined)); } catch (x) { setErreur((x as Error).message); }
            setOccupe(false); cible.value = '';
          }} />
        </label>
        {image && <button type="button" className="lien" onClick={() => changer('')}>Retirer</button>}
      </div>
      {erreur && <p role="alert" className="mt-2 text-sm">{erreur}</p>}
    </div>
  );
}

export function Bloc({ titre, children }: { titre: string; children: ReactNode }) {
  return <fieldset className="flex flex-col gap-6"><legend className="titre mb-5 text-[32px] leading-tight">{titre}</legend>{children}</fieldset>;
}

/** Bouton en deux temps, pour éviter une suppression par erreur. */
export function Supprimer({ action, quoi }: { action: () => void; quoi: string }) {
  const [sur, setSur] = useState(false);
  useEffect(() => { if (!sur) return; const t = setTimeout(() => setSur(false), 5000); return () => clearTimeout(t); }, [sur]);
  return <button type="button" className={sur ? 'btn' : 'lien'} onClick={() => (sur ? action() : setSur(true))}>{sur ? "Confirmer la suppression" : `Supprimer ${quoi}`.trim()}</button>;
}

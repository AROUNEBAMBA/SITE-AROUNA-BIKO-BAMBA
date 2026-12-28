import { useState } from 'react';
import { chargerBase } from '../donnees';
import type { Fichier } from '../types';

export function BoutonCv({ cv }: { cv: Fichier }) {
  const [etat, setEtat] = useState<'' | 'charge' | 'erreur'>('');
  async function telecharger() {
    setEtat('charge');
    try {
      const url = URL.createObjectURL(await (await chargerBase()).lireFichier(cv));
      const a = Object.assign(document.createElement('a'), { href: url, download: cv.nom });
      document.body.append(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
      setEtat('');
    } catch (e) { console.error(e); setEtat('erreur'); }
  }
  return (
    <div>
      <button type="button" className="btn btn-clair" disabled={etat === 'charge'} onClick={telecharger}>{etat === 'charge' ? 'Téléchargement…' : 'Télécharger mon CV'}</button>
      {etat === 'erreur' && <p role="alert" className="mt-2 text-sm">Le CV n’a pas pu être chargé. Réessayez.</p>}
    </div>
  );
}

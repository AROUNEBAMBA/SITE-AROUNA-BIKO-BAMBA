import { useRef, useState, type FormEvent } from 'react';
import { useDonnees } from '../donnees';
import { envoyerMessage } from '../services/contact';

const CLE = 'dernier-message';
export function FormulaireContact() {
  const { contenu: c } = useDonnees();
  const [etat, setEtat] = useState<'saisie' | 'envoi' | 'envoye'>('saisie');
  const [erreur, setErreur] = useState('');
  const ouverture = useRef(Date.now());

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    const v = (n: string) => String(f.get(n) ?? '').trim();
    setErreur('');
    if (v('site_web') || Date.now() - ouverture.current < 3000) return setErreur('Envoi trop rapide. Patientez quelques secondes puis réessayez.');
    if (v('nom').length < 2 || v('objet').length < 2 || v('message').length < 10) return setErreur('Complétez votre nom, l’objet et un message d’au moins 10 caractères.');
    if (!/^[^@ ]+@[^@ ]+[.][^@ ]+$/.test(v('email'))) return setErreur('Vérifiez votre adresse e-mail.');
    let dernier = 0;
    try { dernier = Number(localStorage.getItem(CLE)) || 0; } catch { /* stockage indisponible */ }
    if (Date.now() - dernier < 60_000) return setErreur('Un message vient d’être envoyé. Attendez une minute avant le suivant.');
    if (location.protocol === 'file:' || location.hostname.endsWith('.github.io')) return setErreur('Ceci est un aperçu du site : le message n’a pas été envoyé. Contactez-moi par WhatsApp ou par e-mail.');
    setEtat('envoi');
    try {
      await envoyerMessage({ nom: v('nom'), email: v('email'), organisation: v('organisation'), objet: v('objet'), message: v('message'), site_web: v('site_web') });
      try { localStorage.setItem(CLE, String(Date.now())); } catch { /* sans conséquence */ }
      setEtat('envoye');
    } catch (x) { console.error(x); setEtat('saisie'); setErreur(x instanceof Error && typeof x.cause === 'string' ? x.cause : 'Votre message n’a pas pu être envoyé. Vérifiez votre connexion et réessayez.'); }
  }
  const champ = (n: string, l: string, max: number, plus: object = {}, facultatif = false) => (
    <div className="min-w-0"><label className="etiquette" htmlFor={n}>{l}</label><input id={n} name={n} className="champ !mt-1.5 !px-3 !py-2.5" maxLength={max} required={!facultatif} {...plus} /></div>
  );
  return (
    <div>
      <h2 className="text-[clamp(32px,3.2vw,54px)] leading-[1.13] text-balance">{c.contactTitre}</h2>
      {etat === 'envoye' ? (
        <div role="status" className="entree mt-6 bg-fond p-7 text-encre"><h3 className="text-[30px] leading-tight">Votre message est bien envoyé.</h3><p className="mt-3 text-texte">Merci. Je vous répondrai à l’adresse que vous avez indiquée.</p></div>
      ) : (
        <form onSubmit={envoyer} className="mt-5 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-x-3 gap-y-4 sm:gap-x-5">
            {champ('nom', 'Nom et prénom', 120, { autoComplete: 'name', minLength: 2 })}
            {champ('email', 'Adresse e-mail', 200, { type: 'email', autoComplete: 'email' })}
            {champ('organisation', 'Organisation', 160, { autoComplete: 'organization', placeholder: 'Facultatif' }, true)}
            {champ('objet', 'Objet du message', 160, { minLength: 2 })}
          </div>
          <div><label className="etiquette" htmlFor="message">Message</label><textarea id="message" name="message" rows={3} className="champ !mt-1.5 resize-y !px-3 !py-2.5" required minLength={10} maxLength={5000} /></div>
          <div className="absolute -left-[9999px]" aria-hidden="true"><label>Ne pas remplir<input name="site_web" tabIndex={-1} autoComplete="off" /></label></div>
          {erreur && <p role="alert" className="bg-fond p-3.5 text-base text-encre">{erreur}</p>}
          <button className="btn self-start" disabled={etat === 'envoi'}>{etat === 'envoi' ? 'Envoi en cours…' : 'Envoyer le message'}</button>
        </form>
      )}
    </div>
  );
}

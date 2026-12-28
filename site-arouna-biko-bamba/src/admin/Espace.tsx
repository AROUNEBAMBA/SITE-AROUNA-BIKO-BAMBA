import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router';
import { useDonnees } from '../donnees';
import { connexion, deconnexion, motDePasseOublie, suivreMessages, suivreSession, type Session } from '../services/base-admin';
import type { Message } from '../types';
import { Contenus, type Volet } from './Contenus';
import { Messages } from './Messages';
import { Projets } from './Projets';

function Connexion() {
  const [email, setEmail] = useState('');
  const [mdp, setMdp] = useState('');
  const [info, setInfo] = useState('');
  const [occupe, setOccupe] = useState(false);
  async function valider(e: FormEvent) {
    e.preventDefault(); setInfo(''); setOccupe(true);
    try { await connexion(email.trim(), mdp); }
    catch (x) {
      const code = (x as { code?: string }).code ?? '';
      setInfo(code.includes('too-many') ? 'Trop d’essais. Attendez quelques minutes.' : code.includes('network') ? 'Connexion internet indisponible.' : 'E-mail ou mot de passe incorrect.');
      setOccupe(false);
    }
  }
  async function oublie() {
    if (!email.trim()) return setInfo('Écrivez d’abord votre adresse e-mail.');
    try { await motDePasseOublie(email.trim()); } catch (e) { console.error(e); }
    setInfo('Si un compte existe pour cette adresse, un e-mail vient de partir.');
  }
  return (
    <main className="mx-auto max-w-[440px] px-5 py-[12vh]">
      <h1 className="!text-[46px]">Espace privé</h1>
      <form onSubmit={valider} className="mt-9 flex flex-col gap-6">
        <label className="etiquette">Adresse e-mail<input className="champ" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} /></label>
        <label className="etiquette">Mot de passe<input className="champ" type="password" autoComplete="current-password" required value={mdp} onChange={(e) => setMdp(e.target.value)} /></label>
        {info && <p role="alert" className="bg-fond p-4 text-base">{info}</p>}
        <button className="btn" disabled={occupe}>{occupe ? 'Connexion…' : 'Se connecter'}</button>
        <div className="flex justify-between"><button type="button" className="lien text-base" onClick={oublie}>Mot de passe oublié</button><Link className="lien text-base" to="/">Voir le site</Link></div>
      </form>
    </main>
  );
}

const VOLETS = [['messages', 'Messages'], ['realisations', 'Réalisations'], ['textes', 'Textes'], ['parcours', 'Parcours et CV'], ['coordonnees', 'Photo et contact']] as const;
function Bureau({ email }: { email: string }) {
  const { pret, echec } = useDonnees();
  const [volet, setVolet] = useState<(typeof VOLETS)[number][0]>('messages');
  const [messages, setMessages] = useState<Message[] | null>(null);
  const [erreur, setErreur] = useState('');
  useEffect(() => suivreMessages(setMessages, (e) => { console.error(e); setErreur('Les messages n’ont pas pu être chargés. Rechargez la page.'); }), []);
  const nonLus = messages?.filter((m) => !m.lu).length ?? 0;
  return (
    <div className="marge pb-20">
      <header className="flex flex-wrap items-center justify-between gap-x-8 py-5">
        <p className="font-semibold">Espace privé</p>
        <div className="flex flex-wrap items-center gap-x-6 text-base"><span className="hidden text-discret sm:inline">{email}</span><Link className="lien" to="/">Voir le site</Link><button type="button" className="lien" onClick={deconnexion}>Se déconnecter</button></div>
      </header>
      <nav aria-label="Rubriques de l’espace privé" className="mb-8 flex flex-wrap gap-2">
        {VOLETS.map(([id, nom]) => <button key={id} type="button" aria-current={volet === id ? 'page' : undefined} onClick={() => setVolet(id)} className={`min-h-11 px-4 text-base ${volet === id ? 'bg-encre text-white' : 'bg-fond hover:bg-[#e8e8e8]'}`}>{nom}{id === 'messages' && nonLus > 0 && ` (${nonLus})`}</button>)}
      </nav>
      <main>
        <h1 className="mb-9 !text-[clamp(36px,4vw,54px)]">{VOLETS.find(([id]) => id === volet)![1]}</h1>
        {volet === 'messages' ? <Messages messages={messages} erreur={erreur} /> : !pret ? <p>Chargement…</p> : echec ? <p role="alert">Vos contenus n’ont pas pu être chargés. Rechargez la page avant de modifier quoi que ce soit.</p> : volet === 'realisations' ? <Projets /> : <Contenus key={volet} volet={volet as Volet} />}
      </main>
    </div>
  );
}

export default function Espace() {
  const [s, setS] = useState<Session | null>(null);
  useEffect(() => { document.title = 'Espace privé'; return suivreSession(setS); }, []);
  if (!s) return <p className="p-10">Chargement…</p>;
  if (s.etat === 'deconnecte') return <Connexion />;
  if (s.etat === 'refuse') return (
    <main className="page"><h1 className="!text-[46px]">Accès refusé</h1><p className="mt-6 max-w-[620px]">Le compte {s.email} n’est pas administrateur. Si c’est le vôtre, créez dans Firestore la collection « admins » avec un document portant cet identifiant :</p><p className="mt-4 bg-fond p-4 break-all">{s.uid}</p><button type="button" className="btn mt-8" onClick={deconnexion}>Se déconnecter</button></main>
  );
  return <Bureau email={s.email} />;
}

import { useState } from 'react';
import { marquerLu, supprimerMessage } from '../services/base-admin';
import type { Message } from '../types';
import { Supprimer } from './outils';

const quand = (d: Date | null) => d?.toLocaleString('fr-FR', { dateStyle: 'long', timeStyle: 'short' }) ?? '';
export function Messages({ messages, erreur }: { messages: Message[] | null; erreur: string }) {
  const [ouvert, setOuvert] = useState('');
  const [echec, setEchec] = useState('');
  const faire = (p: Promise<unknown>) => { setEchec(''); p.catch(() => setEchec('L’action n’a pas pu être enregistrée. Réessayez.')); };
  if (erreur) return <p role="alert">{erreur}</p>;
  if (!messages) return <p>Chargement des messages…</p>;
  if (!messages.length) return <p className="max-w-[520px] text-texte">Aucun message pour le moment. Ceux envoyés depuis le formulaire du site apparaîtront ici tout de suite.</p>;
  return (
    <>
      {echec && <p role="alert" className="mb-4 bg-fond p-4">{echec}</p>}
      <ul className="flex flex-col gap-3">
        {messages.map((m) => (
          <li key={m.id} className={m.lu ? 'bg-fond' : 'bg-fond outline-1 outline-encre'}>
            <button type="button" aria-expanded={ouvert === m.id} className="grid w-full gap-x-6 gap-y-1 p-5 text-left sm:grid-cols-[1fr_auto]" onClick={() => { setOuvert(ouvert === m.id ? '' : m.id); if (!m.lu) faire(marquerLu(m.id, true)); }}>
              <span className={`break-words ${m.lu ? '' : 'font-semibold'}`}>{m.objet}{!m.lu && <span className="ml-3 bg-encre px-2 py-0.5 text-[13px] font-medium text-white">Nouveau</span>}</span>
              <span className="text-sm text-discret sm:row-span-2">{quand(m.recuLe)}</span>
              <span className="text-base break-words text-texte">{m.nom}{m.organisation && `, ${m.organisation}`}</span>
            </button>
            {ouvert === m.id && (
              <div className="px-5 pb-5">
                <p className="max-w-[720px] break-words whitespace-pre-line">{m.message}</p>
                <p className="mt-4 text-base break-words text-texte">{m.email}</p>
                <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
                  <a className="btn" href={`mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent('Re: ' + m.objet)}`}>Répondre par e-mail</a>
                  <button type="button" className="lien" onClick={() => { faire(marquerLu(m.id, false)); setOuvert(''); }}>Marquer comme non lu</button>
                  <Supprimer quoi="ce message" action={() => faire(supprimerMessage(m.id))} />
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </>
  );
}

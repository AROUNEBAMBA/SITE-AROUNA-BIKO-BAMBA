import type { NouveauMessage } from '../types';

/** Envoie le message à public/contact.php, qui l'enregistre et le transmet par e-mail. */
export async function envoyerMessage(m: NouveauMessage & { site_web: string }): Promise<void> {
  const r = await fetch('/contact.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(m) });
  const reponse = await r.json().catch(() => null);
  if (!r.ok || reponse?.ok !== true) throw new Error(reponse?.erreur ?? `Réponse ${r.status}`, { cause: reponse?.erreur });
}

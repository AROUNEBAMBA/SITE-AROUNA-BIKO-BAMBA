export function moisLisible(d: string): string {
  const m = /^(\d{4})-(\d{2})$/.exec(d);
  if (!m) return d;
  const t = new Date(Number(m[1]), Number(m[2]) - 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return t[0].toUpperCase() + t.slice(1);
}
export const numeros = (t: string) => t.split('\n').map((n) => n.trim()).filter(Boolean);
export const lienTel = (n: string) => `tel:${n.replace(/[^+\d]/g, '')}`;
const DEMANDE = 'Bonjour, je vous contacte depuis votre site pour un projet de site web ou de communication numérique.';
/** Ouvre directement la discussion WhatsApp, avec un message déjà écrit. */
export const lienWhatsApp = (n: string) => `https://wa.me/${n.replace(/\D/g, '')}?text=${encodeURIComponent(DEMANDE)}`;
/** N'accepte que les adresses web, pour écarter les liens « javascript: ». */
export const lienSur = (u: string) => (/^https?:\/\//i.test(u) ? u : '');

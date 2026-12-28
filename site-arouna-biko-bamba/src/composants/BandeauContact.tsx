import { lienTel, lienWhatsApp, numeros } from '../dates';
import { useDonnees } from '../donnees';

/** Bandeau de contact qui défile lentement en haut du site. Les coordonnées sont celles du site. */
export function BandeauContact({ defile }: { defile: boolean }) {
  const { contenu: c } = useDonnees();
  const elements = [
    ['Vos clients vous cherchent sur Internet. Vous trouvent-ils ?', '#contact'],
    ['Création de sites web à Abidjan, en France et à l’international', '#contact'],
    ['Sites vitrines, boutiques en ligne, marketing digital', '#contact'],
    ['Communication UGC et publicité d’entreprise', '#contact'],
    ...(c.whatsapp ? [[`Parlons de votre projet sur WhatsApp : ${c.whatsapp}`, lienWhatsApp(c.whatsapp)]] : []),
    ...(c.email ? [[`E-mail : ${c.email}`, `mailto:${c.email}?subject=${encodeURIComponent('Projet de site web ou de communication numérique')}`]] : []),
    // Le numéro WhatsApp est déjà affiché plus haut.
    ...numeros(c.telephones).filter((n) => lienTel(n) !== lienTel(c.whatsapp)).map((n) => [`Téléphone : ${n}`, lienTel(n)]),
    ['Contactez-moi maintenant', '#contact'],
  ];
  // Deux groupes identiques se suivent pour que le défilement n'ait pas de coupure.
  const groupe = (copie: boolean) => (
    <div className="bandeau-groupe" aria-hidden={copie || undefined}>
      {elements.map(([texte, url]) => <a key={texte} href={url} tabIndex={copie ? -1 : undefined} {...(url.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>{texte}</a>)}
    </div>
  );
  return (
    <aside aria-label="Contact" className={`bandeau ${defile ? '' : 'arret'}`}>
      <span className="bandeau-titre" aria-hidden="true">Contact</span>
      <div className="bandeau-fenetre"><div className="bandeau-piste">{groupe(false)}{groupe(true)}</div></div>
    </aside>
  );
}

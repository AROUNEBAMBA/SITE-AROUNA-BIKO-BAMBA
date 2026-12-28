import { useEffect, useState } from 'react';
import { chargerBase } from '../donnees';

const cache = new Map<string, Promise<string>>();
export function lireImage(id: string): Promise<string> {
  if (!cache.has(id)) {
    const p = chargerBase().then((b) => b.lireMedia(id));
    p.catch(() => cache.delete(id));
    cache.set(id, p);
  }
  return cache.get(id)!;
}

/** Affiche une image de la base, sinon l'image de secours, sinon un aplat gris. */
export function ImageMedia({ id, secours, alt, className = '', prioritaire }: { id: string; secours?: string; alt: string; className?: string; prioritaire?: boolean }) {
  const [src, setSrc] = useState(id ? '' : secours);
  useEffect(() => {
    let actif = true;
    if (!id) { setSrc(secours); return; }
    setSrc('');
    lireImage(id).then((s) => actif && setSrc(s), () => actif && setSrc(secours));
    return () => { actif = false; };
  }, [id, secours]);
  if (!src) return <div role="img" aria-label={alt} className={`grid place-items-center bg-[#e4e4e4] text-[15px] text-texte ${className}`} />;
  return <img src={src} alt={alt} className={`object-cover ${className}`} fetchPriority={prioritaire ? 'high' : undefined} loading={prioritaire ? undefined : 'lazy'} decoding="async" />;
}

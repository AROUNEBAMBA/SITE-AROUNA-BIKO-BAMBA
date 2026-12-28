import { useEffect, useRef, useState } from 'react';

/** Menu du site, rangé derrière les trois points en haut à droite. */
export function MenuPoints({ menu }: { menu: string[][] }) {
  const [ouvert, setOuvert] = useState(false);
  const boite = useRef<HTMLElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!ouvert) return;
    const dehors = (e: Event) => { if (!boite.current?.contains(e.target as Node)) setOuvert(false); };
    const touche = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOuvert(false); bouton.current?.focus(); } };
    document.addEventListener('pointerdown', dehors);
    document.addEventListener('focusin', dehors);
    document.addEventListener('keydown', touche);
    return () => { document.removeEventListener('pointerdown', dehors); document.removeEventListener('focusin', dehors); document.removeEventListener('keydown', touche); };
  }, [ouvert]);
  return (
    <nav ref={boite} aria-label="Navigation principale" className="scene-points">
      <button ref={bouton} type="button" aria-label="Menu" aria-expanded={ouvert} aria-controls="menu-principal" onClick={() => setOuvert(!ouvert)}>
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="5" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="12" cy="19" r="2" /></svg>
      </button>
      <div id="menu-principal" className="scene-menu" hidden={!ouvert} style={ouvert ? undefined : { display: 'none' }}>
        {menu.map(([h, n]) => <a key={h} href={h} onClick={() => setOuvert(false)}>{n}</a>)}
      </div>
    </nav>
  );
}

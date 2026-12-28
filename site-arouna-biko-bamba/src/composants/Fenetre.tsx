import { useRef, type ReactNode } from 'react';

/** Bouton qui ouvre un contenu par-dessus la page : le site garde ainsi deux pages. */
export function Fenetre({ bouton, titre, children }: { bouton: string; titre: string; children: ReactNode }) {
  const d = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button type="button" className="btn btn-blanc" onClick={() => d.current?.showModal()}>{bouton}</button>
      <dialog ref={d} aria-label={titre} className="fenetre" onClick={(e) => { if (e.target === d.current) d.current?.close(); }}>
        <div className="p-[clamp(20px,4vw,56px)]">
          <div className="mb-8 flex items-start justify-between gap-6"><h2 className="text-[clamp(38px,5vw,72px)] leading-[1.1]">{titre}</h2><button type="button" className="btn btn-clair" onClick={() => d.current?.close()}>Fermer</button></div>
          {children}
        </div>
      </dialog>
    </>
  );
}

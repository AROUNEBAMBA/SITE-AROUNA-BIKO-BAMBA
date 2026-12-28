import { useEffect } from 'react';
import { BoutonCv } from '../composants/BoutonCv';
import { Fenetre } from '../composants/Fenetre';
import { ImageMedia } from '../composants/ImageMedia';
import { Scene } from '../composants/Scene';
import { lienSur, lienTel, moisLisible, numeros } from '../dates';
import { useDonnees } from '../donnees';
import { NOM, TITRE } from '../seo';
import { NOMS_RUBRIQUES, RUBRIQUES } from '../types';
import { FormulaireContact } from './Contact';

const MENU = [['#haut', 'Accueil'], ['#contact', 'Profil et contact']];

/** Le site tient en deux pages : l'animation, puis profil et contact. */
export function Site() {
  const { contenu: c, projets } = useDonnees();
  useEffect(() => { document.title = TITRE; }, []);
  const etapes = RUBRIQUES.flatMap((r) => c.parcours[r] ?? []);
  const parcours = etapes.length > 1 || etapes.some((e) => e.date || e.detail);
  const liens = [
    ...numeros(c.telephones).map((n) => [n, lienTel(n)]),
    ...(c.email ? [[c.email, `mailto:${c.email}`]] : []),
    ...(lienSur(c.linkedin) ? [['LinkedIn', c.linkedin]] : []),
    ...c.reseaux.filter((r) => lienSur(r.url)).map((r) => [r.nom, r.url]),
  ];
  const suite = (
    <>
      {[...c.aPropos.split(/\n\s*\n/), c.ambition].filter(Boolean).map((p, i) => <p key={i}>{p}</p>)}
      <ul aria-label="Mes expertises" className="titre mt-2 grid grid-cols-2 gap-x-6 gap-y-1 text-[21px] leading-[1.35] font-normal">{c.expertises.map((e, i) => <li key={i}>{e.titre}</li>)}</ul>
    </>
  );
  return (
    <main>
      <div id="haut"><Scene menu={MENU} /></div>
      <section id="contact" className="page-deux">
        <div className="volet bg-rouge text-white">
          <h2 className="text-[clamp(34px,min(4.3vw,7.6svh),72px)] leading-[1.13] text-balance">{c.accroche}</h2>
          <p className="max-w-[640px] text-[19px] leading-[1.42] font-semibold">{c.aProposIntro}</p>
          <div className="hidden max-w-[640px] flex-col gap-3 text-[19px] leading-[1.42] font-semibold lg:flex">{suite}</div>
          <details className="depliant lg:hidden"><summary>Lire la suite</summary><div className="mt-3 flex flex-col gap-3 text-[19px] leading-[1.42] font-semibold">{suite}</div></details>
          {(c.cv || projets.length > 0 || parcours) && (
            <div className="flex flex-wrap gap-3">
              {projets.length > 0 && (
                <Fenetre bouton="Mes réalisations" titre="Réalisations">
                  <div className="grid gap-x-10 gap-y-12 md:grid-cols-2">
                    {projets.map((p) => (
                      <article key={p.id}>
                        <ImageMedia id={p.couvertureId} alt={`Couverture : ${p.titre}`} className="aspect-[4/3] w-full !bg-ciel" />
                        <h3 className="mt-4 text-[30px] leading-[1.2]">{p.titre}</h3>
                        <p className="text-base text-discret">{[p.categorie, p.role, moisLisible(p.date)].filter(Boolean).join(' · ')}</p>
                        {p.description && <p className="mt-2 whitespace-pre-line text-texte">{p.description}</p>}
                        {p.imageIds.length > 0 && <div className="mt-4 grid grid-cols-3 gap-3">{p.imageIds.map((i, n) => <ImageMedia key={i} id={i} alt={`${p.titre}, image ${n + 1}`} className="aspect-[4/3] w-full" />)}</div>}
                        {lienSur(p.lien) && <a href={lienSur(p.lien)} target="_blank" rel="noopener noreferrer" className="lien font-semibold">Voir le projet</a>}
                      </article>
                    ))}
                  </div>
                </Fenetre>
              )}
              {parcours && (
                <Fenetre bouton="Mon parcours" titre="Parcours">
                  <div className="flex flex-col gap-9">
                    {RUBRIQUES.filter((r) => c.parcours[r]?.length).map((r) => (
                      <div key={r} className="grid gap-x-12 gap-y-3 md:grid-cols-[1fr_2fr]">
                        <h3 className="text-[28px] leading-[1.2] text-rouge">{NOMS_RUBRIQUES[r]}</h3>
                        <ul className="flex flex-col gap-4">{c.parcours[r].map((e, i) => <li key={i}><p className="text-[20px] leading-snug font-bold">{e.titre}</p><p className="whitespace-pre-line text-texte">{[e.date, e.detail].filter(Boolean).join(' · ')}</p></li>)}</ul>
                      </div>
                    ))}
                  </div>
                </Fenetre>
              )}
              {c.cv && <BoutonCv cv={c.cv} />}
            </div>
          )}
        </div>
        <div className="volet bg-encre text-white">
          <FormulaireContact />
          <footer className="flex flex-col gap-2 text-[15px]">
            <p className="flex flex-wrap gap-x-6 font-semibold">{liens.map(([n, u]) => <a key={u} href={u} className="py-1.5 hover:underline" {...(u.startsWith('http') && { target: '_blank', rel: 'noopener noreferrer' })}>{n}</a>)}</p>
            <p className="text-sm text-ciel" suppressHydrationWarning>© {new Date().getFullYear()} {NOM}. Site officiel.</p>
          </footer>
        </div>
      </section>
    </main>
  );
}

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { lienTel, lienWhatsApp, numeros } from '../dates';
import { useDonnees } from '../donnees';
import applis from '../images/applis.webp';
import avion from '../images/avion.webp';
import globe from '../images/globe.webp';
import ondes from '../images/ondes.webp';
import portrait from '../images/portrait.webp';
import reunion from '../images/reunion.webp';
import taureau from '../images/taureau.webp';
import ugc from '../images/ugc.svg';
import { BandeauContact } from './BandeauContact';
import { ImageMedia } from './ImageMedia';
import { MenuPoints } from './MenuPoints';

const NUIT = '#03203d', CIEL = '#639cc5', ROUGE = '#eb2f33';
// expertise : position dans la liste modifiable depuis l'espace privé.
const TABLEAUX = [
  { image: '', fond: CIEL, encre: '', expertise: -1, legende: '', taille: 1 },
  { image: avion, fond: NUIT, encre: '#fff', expertise: 1, legende: 'Faire passer le message', taille: 0.98 },
  { image: globe, fond: NUIT, encre: '#fff', expertise: 2, legende: 'Le numérique à portée de main', taille: 1.02 },
  { image: applis, fond: ROUGE, encre: '#fff', expertise: 3, legende: 'Être présent là où tout se passe', taille: 0.8 },
  { image: ugc, fond: NUIT, encre: '#fff', expertise: 4, legende: 'Des contenus vrais pour votre marque', taille: 1 },
  { image: reunion, fond: CIEL, encre: NUIT, expertise: 5, legende: 'Écouter, planifier, coordonner', taille: 1.12 },
  { image: ondes, fond: NUIT, encre: '#fff', expertise: 6, legende: 'Donner vie aux images et aux sons', taille: 1.25 },
];
const N = TABLEAUX.length;
const DUREE = 5000;
const DUREE_PORTRAIT = 15_000;

export function Scene({ menu }: { menu: string[][] }) {
  const { contenu: c } = useDonnees();
  const [i, setI] = useState(0);
  const [lecture, setLecture] = useState(false);
  const [survol, setSurvol] = useState(false);
  const depart = useRef(0);
  const aller = (n: number) => setI((n + N) % N);
  useEffect(() => setLecture(!matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  useEffect(() => {
    if (!lecture || survol) return;
    const t = setTimeout(() => { if (!document.hidden) setI((x) => (x + 1) % N); }, i === 0 ? DUREE_PORTRAIT : DUREE);
    return () => clearTimeout(t);
  }, [i, lecture, survol]);

  const t = TABLEAUX[i];
  const nomDe = (n: number) => (n === 0 ? 'Arouna Biko Bamba' : c.expertises[TABLEAUX[n].expertise]?.titre ?? '');
  const place = (n: number) => ['centre', 'suivant', 'attente'][(n - i + N) % N] ?? ((n - i + N) % N === N - 1 ? 'parti' : 'attente');

  return (
    <section aria-label="Présentation" className={`scene ${i === 0 ? 'accueil' : ''}`} style={{ backgroundColor: t.fond, color: t.encre || undefined }}
      onPointerDown={(e) => { depart.current = e.clientX; }}
      onPointerUp={(e) => { const d = e.clientX - depart.current; if (e.pointerType !== 'mouse' && Math.abs(d) > 45) aller(i + (d < 0 ? 1 : -1)); }}>
      <div className="scene-halo" aria-hidden="true" />
      <header className="scene-tete">
        <a href="#haut" onClick={() => setI(0)} className="titre scene-marque">Arouna Biko Bamba</a>
        <BandeauContact defile={lecture} />
        <MenuPoints menu={menu} />
      </header>

      <div className="scene-objets">
        {TABLEAUX.map((x, n) => (
          <div key={n} className={`objet ${n === 0 ? 'objet-profil' : ''} ${place(n)}`} style={{ '--t': x.taille } as CSSProperties} aria-hidden={n !== i}>
            <div className="objet-flotte">
              {n === 0 ? <ImageMedia prioritaire id={c.portraitId} secours={portrait} alt="Portrait d’Arouna Biko Bamba" className="objet-portrait" />
                : <img src={x.image} alt="" draggable={false} decoding="async" />}
            </div>
            {n > 0 && <div className="objet-ombre" />}
          </div>
        ))}
        <div className="scene-voile" aria-hidden="true" />
      </div>
      <h1 className={`scene-nom ${i === 0 ? '' : 'efface'}`} aria-hidden={i !== 0}>Arouna Biko Bamba</h1>
      {i === 0 && (
        <div className="scene-contacts">
          {numeros(c.telephones).map((n) => <a key={n} href={lienTel(n)}>{n}</a>)}
          {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
        </div>
      )}

      <div className="scene-texte" onMouseEnter={() => setSurvol(true)} onMouseLeave={() => setSurvol(false)}>
        <div className="scene-fleches">
          <button type="button" aria-label="Image précédente" onClick={() => aller(i - 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5L8 12L15 19" /></svg></button>
          <button type="button" aria-label="Image suivante" onClick={() => aller(i + 1)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5L16 12L9 19" /></svg></button>
          <button type="button" aria-label={lecture ? 'Mettre l’animation en pause' : 'Lancer l’animation'} onClick={() => setLecture(!lecture)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={lecture ? 'M9 6V18M15 6V18' : 'M8 5L18 12L8 19Z'} /></svg></button>
        </div>
        <div key={i} className="scene-mots">
          {i === 0 ? <p className="scene-metier"><img src={taureau} alt="" width="52" height="52" className="scene-logo" />{c.surtitre}</p> : <h2>{nomDe(i)}</h2>}
          <p className="scene-phrase">{i === 0 ? c.presentation : c.expertises[t.expertise]?.texte}</p>
        </div>
        <div className="scene-actions">
          <a href="#contact" className="scene-bouton">Me contacter</a>
          {c.whatsapp && (
            <a href={lienWhatsApp(c.whatsapp)} target="_blank" rel="noopener noreferrer" className="scene-whatsapp" aria-label="Me contacter sur WhatsApp">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
              WhatsApp
            </a>
          )}
        </div>
      </div>

      <ul className="scene-liste" aria-label="Choisir une image" onMouseEnter={() => setSurvol(true)} onMouseLeave={() => setSurvol(false)}>
        {TABLEAUX.map((_, n) => <li key={n}><button type="button" aria-current={n === i} onClick={() => aller(n)}><span className="point" aria-hidden="true" /><span className="intitule">{n === 0 ? 'Profil' : nomDe(n)}</span></button></li>)}
      </ul>
      <p className="scene-legende" key={`l${i}`}>{t.legende}</p>
      {i > 0 && <button type="button" className="scene-suivant" aria-label={`Voir : ${nomDe((i + 1) % N)}`} onClick={() => aller(i + 1)} />}
    </section>
  );
}

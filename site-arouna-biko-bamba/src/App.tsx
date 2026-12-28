import { lazy, Suspense } from 'react';
import { Link, Route, Routes } from 'react-router';
import { FournisseurDonnees } from './donnees';
import { Site } from './pages/Site';

const Admin = lazy(() => import('./admin/Admin'));
export function App() {
  return (
    <FournisseurDonnees>
      <Routes>
        <Route path="/" element={<Site />} />
        <Route path="/admin/*" element={<Suspense fallback={<p className="p-10">Chargement…</p>}><Admin /></Suspense>} />
        <Route path="*" element={<main className="page"><h1>Page introuvable</h1><Link className="btn mt-8" to="/">Retour au site</Link></main>} />
      </Routes>
    </FournisseurDonnees>
  );
}

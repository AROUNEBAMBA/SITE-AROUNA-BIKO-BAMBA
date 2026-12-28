import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { baseConfiguree } from '../services/config';

const Espace = lazy(() => import('./Espace'));
export default function Admin() {
  if (!baseConfiguree) return <main className="page"><h1>Page introuvable</h1><Link className="btn mt-8" to="/">Retour au site</Link></main>;
  return <Suspense fallback={<p className="p-10">Chargement…</p>}><Espace /></Suspense>;
}

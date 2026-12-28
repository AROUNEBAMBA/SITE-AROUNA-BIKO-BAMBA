import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { App } from './App';
import './index.css';

const racine = document.getElementById('racine')!;
const app = <StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>;
if (racine.firstElementChild) hydrateRoot(racine, app); else createRoot(racine).render(app);

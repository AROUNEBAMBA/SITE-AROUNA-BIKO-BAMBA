// Aperçu hors ligne du site, sans base de données : le formulaire annonce qu'il n'est pas relié.
import { createRoot } from 'react-dom/client';
import { MemoryRouter } from 'react-router';
import { App } from '../src/App';
import '../src/index.css';
createRoot(document.getElementById('racine')!).render(<MemoryRouter><App /></MemoryRouter>);

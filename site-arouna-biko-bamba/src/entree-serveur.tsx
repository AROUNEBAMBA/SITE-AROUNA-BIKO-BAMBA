import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from './App';
export { DESCRIPTION, MOTS_CLES, NOM, TITRE } from './seo';
export const rendre = (chemin: string) => renderToString(<StrictMode><StaticRouter location={chemin}><App /></StaticRouter></StrictMode>);

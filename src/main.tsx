import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import { I18nProvider, LanguageToggle } from './i18n.tsx';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <I18nProvider>
    <App />
    <LanguageToggle />
  </I18nProvider>
);

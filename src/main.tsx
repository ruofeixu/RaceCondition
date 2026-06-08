import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import { initI18n } from '@/utils/i18n';
import { loadSettings } from '@/utils/persist';
import './styles/globals.css';
import './styles/glitch.css';

const settings = loadSettings();
initI18n(settings?.language ?? 'zh-CN');

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);

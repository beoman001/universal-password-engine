import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { DocsApp } from './DocsApp';
import './index.css';

const el = document.getElementById('root');
if (!el) throw new Error('Missing #root element');

createRoot(el).render(
  <StrictMode>
    <DocsApp />
  </StrictMode>
);

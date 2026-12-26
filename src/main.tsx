import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { resetLegacyMockStorage } from './services/storageCleanup';
import './index.css';

// One-time, guarded cleanup of legacy mock data keys (theme/UI prefs preserved).
resetLegacyMockStorage();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>
);

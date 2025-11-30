import { StrictMode } from 'react';
import { hydrateRoot } from 'react-dom/client';
import App from './App.jsx';

const container = document.getElementById('root');

try {
  hydrateRoot(
    container,
    <StrictMode>
      <App path={window.location.pathname} />
    </StrictMode>,
  );
  window.__reactHydrated = true;
  document.documentElement.classList.remove('reveal-fallback');
} catch (error) {
  console.error('Hydration failed', error);
  document.documentElement.classList.add('reveal-fallback');
}

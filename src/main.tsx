import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import { ThemeProvider } from './context/ThemeContext';
import { PortalStoreProvider } from './context/PortalStoreContext';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <PortalStoreProvider>
        <App />
      </PortalStoreProvider>
    </ThemeProvider>
  </StrictMode>
);

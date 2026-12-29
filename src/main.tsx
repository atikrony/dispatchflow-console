import '@fontsource/barlow/latin-400.css';
import '@fontsource/barlow/latin-500.css';
import '@fontsource/barlow/latin-600.css';
import '@fontsource/barlow-semi-condensed/latin-400.css';
import '@fontsource/barlow-semi-condensed/latin-600.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { App } from './app/App';
import { startRecordSync, store } from './app/store';
import { observeSession } from './features/auth/authService';
import { sessionEnded, sessionStarted } from './features/auth/authSlice';
import { seedShipments } from './features/shipments/shipmentsSlice';

startRecordSync();
observeSession((user) => store.dispatch(user ? sessionStarted(user) : sessionEnded()));
void store.dispatch(seedShipments());

const container = document.getElementById('root');
if (!container) throw new Error('index.html is missing the #root element.');

// Going back after a logout can bring back a frozen copy of a signed-in page from the browser's
// back/forward cache. Reloading runs the route guards again with the session as it is now.
window.addEventListener('pageshow', (event) => {
  if (!event.persisted) return;
  document.body.hidden = true;
  window.location.reload();
});

createRoot(container).render(
  <StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </StrictMode>,
);

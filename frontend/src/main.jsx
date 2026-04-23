import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { BrowserRouter } from 'react-router';
import {Provider} from "react-redux"
import { store } from './store/store.js';
import { initSentry } from './utils/sentry';

initSentry();

if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}
// import { ThemeProvider } from './contexts/ThemeContext';

createRoot(document.getElementById('root')).render(
  <StrictMode>
   
      <Provider store={store}>
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </Provider>
   
  </StrictMode>,
)

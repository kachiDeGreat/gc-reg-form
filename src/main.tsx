import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { AdminPage } from './components/AdminPage';
import App from './App.tsx';
import './index.css';
import './App.css';

const isAdminRoute = window.location.pathname.startsWith('/admin');

createRoot(document.getElementById('root')!).render(
  <StrictMode>{isAdminRoute ? <AdminPage /> : <App />}</StrictMode>
);

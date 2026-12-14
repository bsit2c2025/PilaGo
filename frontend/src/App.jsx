import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import PublicPortal from './pages/PublicPortal';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <PublicPortal />
      </BrowserRouter>
    </AuthProvider>
  );
}

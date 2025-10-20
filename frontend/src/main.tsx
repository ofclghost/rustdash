import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Scheduler from './pages/Scheduler';
import ConfigPage from './pages/ConfigPage';
import Plugins from './pages/Plugins';
import Advanced from './pages/Advanced';
import FileExplorer from './pages/FileExplorer';
import Install from './pages/Install';
import Layout from './shared/Layout';
import { useMe } from './shared/useMe';

function Protected({ children }: { children: React.ReactNode }) {
  const { me, loading } = useMe();
  if (loading) return <div style={{padding:20}}>Loading...</div>;
  if (!me) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

const App = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="scheduler" element={<Scheduler />} />
        <Route path="config" element={<ConfigPage />} />
        <Route path="plugins" element={<Plugins />} />
        <Route path="advanced" element={<Advanced />} />
        <Route path="files" element={<FileExplorer />} />
        <Route path="install" element={<Install />} />
      </Route>
    </Routes>
  </BrowserRouter>
);

createRoot(document.getElementById('root')!).render(<App />);

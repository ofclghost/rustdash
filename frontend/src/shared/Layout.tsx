import React from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import api from './api';

export default function Layout(){
  const nav = useNavigate();
  async function logout(){
    await api.post('/auth/logout');
    nav('/login');
  }
  return (
    <div style={{display:'grid', gridTemplateColumns:'250px 1fr', minHeight:'100vh'}}>
      <aside style={{background:'#111', color:'#fff', padding:16}}>
        <h2>RustDash</h2>
        <nav style={{display:'grid', gap:8}}>
          <Link to="/">Dashboard</Link>
          <Link to="/scheduler">Scheduler</Link>
          <Link to="/config">Configuration</Link>
          <Link to="/plugins">Plugins</Link>
          <Link to="/advanced">Advanced</Link>
          <Link to="/files">File Explorer</Link>
          <Link to="/install">Install</Link>
          <button onClick={logout} style={{marginTop:12}}>Logout</button>
        </nav>
      </aside>
      <main style={{padding:24}}>
        <Outlet />
      </main>
    </div>
  );
}

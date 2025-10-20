import React, { useEffect, useState } from 'react';
import api from '../shared/api';

export default function Dashboard(){
  const [status, setStatus] = useState<any>(null);
  async function refresh(){ const r = await api.get('/server/status'); setStatus(r.data); }
  useEffect(()=>{ refresh(); }, []);
  async function action(kind:'start'|'stop'|'restart'){
    await api.post(`/server/${kind}`); await refresh();
  }
  if(!status) return <div>Loading...</div>;
  return (
    <div>
      <h1>Server Status: {status.status}{status.installed?'':' (not installed)'}</h1>
      <div style={{display:'flex', gap:8}}>
        <button onClick={()=>action('start')}>Start</button>
        <button onClick={()=>action('stop')}>Stop</button>
        <button onClick={()=>action('restart')}>Restart</button>
      </div>
      <p>Player count: (requires RCON integration) — TODO</p>
    </div>
  );
}

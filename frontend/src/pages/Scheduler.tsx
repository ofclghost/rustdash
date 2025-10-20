import React, { useEffect, useState } from 'react';
import api from '../shared/api';

export default function Scheduler(){
  const [rows, setRows] = useState<any[]>([]);
  const [type, setType] = useState('restart');
  const [mode, setMode] = useState('interval');
  const [interval, setInterval] = useState(60);
  const [cron, setCron] = useState('0 4 * * *'); // 04:00 UTC daily

  async function load(){ const r = await api.get('/scheduler'); setRows(r.data); }
  useEffect(()=>{ load(); }, []);

  async function add(){
    await api.post('/scheduler', {
      type,
      mode,
      interval_minutes: mode === 'interval' ? interval : undefined,
      cron: mode === 'specific' ? cron : undefined,
      enabled: true
    });
    await load();
  }
  async function del(id:number){ await api.delete(`/scheduler/${id}`); await load(); }
  return (
    <div>
      <h1>Scheduler</h1>
      <div style={{display:'grid', gap:8, maxWidth:600}}>
        <select value={type} onChange={e=>setType(e.target.value)}>
          <option value="restart">Restart</option>
          <option value="mapwipe">Map Wipe</option>
          <option value="bpwipe">Map + BP Wipe</option>
        </select>
        <select value={mode} onChange={e=>setMode(e.target.value)}>
          <option value="interval">Interval</option>
          <option value="specific">Specific Time (cron)</option>
          <option value="forcedwipe">Forced Wipe (first Thu 19:00 UTC)</option>
        </select>
        {mode==='interval' && <input type="number" value={interval} onChange={e=>setInterval(parseInt(e.target.value))} placeholder="Minutes" />}
        {mode==='specific' && <input value={cron} onChange={e=>setCron(e.target.value)} placeholder="Cron (m h dom mon dow)" />}
        <button onClick={add}>Add Schedule</button>
      </div>
      <h2>Existing</h2>
      <ul>
        {rows.map(r=> <li key={r.id}>
          #{r.id} {r.type} — {r.mode} {r.cron||r.interval_minutes||''}
          <button onClick={()=>del(r.id)} style={{marginLeft:8}}>Delete</button>
        </li>)}
      </ul>
    </div>
  );
}

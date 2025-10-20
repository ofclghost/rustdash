import React, { useEffect, useState } from 'react';
import api from '../shared/api';

export default function ConfigPage(){
  const [cfg, setCfg] = useState<any>(null);
  useEffect(()=>{ api.get('/config').then(r=>setCfg(r.data)); },[]);
  async function save(){ await api.post('/config', cfg); alert('Saved'); }
  if(!cfg) return <div>Loading...</div>;
  return (
    <div style={{display:'grid', gap:8, maxWidth:600}}>
      <h1>Configuration</h1>
      {Object.keys(cfg).map(k=> (
        <label key={k} style={{display:'grid', gap:4}}>
          {k}
          <input value={cfg[k]} onChange={e=>setCfg({...cfg, [k]: e.target.value})} />
        </label>
      ))}
      <button onClick={save}>Save</button>
    </div>
  );
}

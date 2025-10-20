import React, { useEffect, useState } from 'react';
import api from '../shared/api';

export default function Plugins(){
  const [list, setList] = useState<any[]>([]);
  async function load(){ const r = await api.get('/plugins'); setList(r.data); }
  useEffect(()=>{ load(); }, []);
  async function upload(e: React.ChangeEvent<HTMLInputElement>){
    const f = e.target.files?.[0]; if(!f) return;
    const fd = new FormData(); fd.append('plugin', f);
    await api.post('/plugins/upload', fd);
    await load();
  }
  async function enable(n:string){ await api.post(`/plugins/${encodeURIComponent(n)}/enable`); await load(); }
  async function disable(n:string){ await api.post(`/plugins/${encodeURIComponent(n)}/disable`); await load(); }
  async function del(n:string){ await api.delete(`/plugins/${encodeURIComponent(n)}`); await load(); }

  return (
    <div>
      <h1>Oxide/uMod Plugins</h1>
      <input type="file" onChange={upload} accept=".cs" />
      <ul>
        {list.map(p=> <li key={p.name}>
          {p.name} {p.enabled?'(enabled)':'(disabled)'} 
          {p.enabled ? <button onClick={()=>disable(p.name)}>Disable</button> : <button onClick={()=>enable(p.name)}>Enable</button>}
          <button onClick={()=>del(p.name)} style={{marginLeft:8}}>Delete</button>
        </li>)}
      </ul>
    </div>
  );
}

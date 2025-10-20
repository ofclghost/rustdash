import React, { useEffect, useState } from 'react';
import api from '../shared/api';

export default function FileExplorer(){
  const [cwd, setCwd] = useState<string>('.');
  const [entries, setEntries] = useState<any[]>([]);
  const [filePath, setFilePath] = useState<string>('');
  const [content, setContent] = useState<string>('');
  async function load(p=cwd){
    const r = await api.get('/files/tree', { params: { path: p } });
    setCwd(r.data.path); setEntries(r.data.entries);
  }
  useEffect(()=>{ load('.'); }, []);
  async function openFile(name:string){
    const rel = `${cwd}/${name}`;
    const r = await api.get('/files/read', { params: { path: rel } });
    setFilePath(rel); setContent(r.data.content);
  }
  async function save(){
    await api.post('/files/write', { path: filePath, content });
    alert('Saved');
  }
  return (
    <div style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:16}}>
      <div>
        <h2>Tree: {cwd}</h2>
        <ul>
          {entries.map(e=> <li key={e.name}>
            {e.isDir ? <button onClick={()=>load(`${cwd}/${e.name}`)}>[DIR]</button> :
              <button onClick={()=>openFile(e.name)}>[FILE]</button>} {e.name}
          </li>)}
        </ul>
      </div>
      <div>
        <h2>Editor: {filePath}</h2>
        <textarea style={{width:'100%', height:400}} value={content} onChange={e=>setContent(e.target.value)} />
        <div><button onClick={save}>Save</button></div>
      </div>
    </div>
  );
}

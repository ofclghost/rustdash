import React, { useState } from 'react';
import api from '../shared/api';

export default function Install(){
  const [log, setLog] = useState<string>('');
  async function install(){
    const r = await api.post('/server/install');
    setLog(r.data.log || 'Requested install.');
  }
  return (
    <div>
      <h1>Install Rust Server</h1>
      <p>Press the button to install SteamCMD and the Rust Dedicated Server. This may take several minutes.</p>
      <button onClick={install}>One-Button Install</button>
      <pre style={{whiteSpace:'pre-wrap', background:'#111', color:'#0f0', padding:12, marginTop:12}}>{log}</pre>
    </div>
  );
}

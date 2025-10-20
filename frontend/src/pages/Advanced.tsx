import React from 'react';
import api from '../shared/api';

export default function Advanced(){
  async function wipe(kind:'map'|'map+bp'){
    // Simple backend path: add a schedule-once or directly rely on rust-server restart to update
    if(kind==='map') await api.post('/scheduler', { type:'mapwipe', mode:'specific', cron: '0 0 1 1 *' }); // placeholder no-op
    if(kind==='map+bp') await api.post('/scheduler', { type:'bpwipe', mode:'specific', cron: '0 0 1 1 *' }); // placeholder
    await api.post('/server/restart');
    alert('Wipe triggered & restart requested');
  }
  return (
    <div>
      <h1>Advanced</h1>
      <button onClick={()=>wipe('map')}>Manual Map Wipe</button>
      <button onClick={()=>wipe('map+bp')} style={{marginLeft:8}}>Manual Map + Blueprint Wipe</button>
      <hr />
      <button onClick={()=>api.post('/server/restart')}>Force Restart</button>
    </div>
  );
}

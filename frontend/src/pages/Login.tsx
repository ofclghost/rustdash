import React, { useState } from 'react';
import api from '../shared/api';
import { useNavigate } from 'react-router-dom';

export default function Login(){
  const nav = useNavigate();
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('ChangeMeStrong!');
  const [error, setError] = useState('');
  async function submit(e: React.FormEvent){
    e.preventDefault();
    try{
      await api.post('/auth/login', { email, password });
      nav('/');
    }catch(err:any){
      setError(err.response?.data?.error || 'Login failed');
    }
  }
  return (
    <div style={{display:'grid', placeItems:'center', height:'100vh'}}>
      <form onSubmit={submit} style={{display:'grid', gap:12, padding:24, border:'1px solid #ddd', borderRadius:8}}>
        <h2>Login</h2>
        {error && <div style={{color:'red'}}>{error}</div>}
        <input placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} />
        <input placeholder="Password" type="password" value={password} onChange={e=>setPassword(e.target.value)} />
        <button type="submit">Sign in</button>
      </form>
    </div>
  );
}

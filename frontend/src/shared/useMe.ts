import { useEffect, useState } from 'react';
import api from './api';

export function useMe() {
  const [me, setMe] = useState<{email:string}|null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    api.get('/auth/me').then(r=>setMe(r.data)).catch(()=>setMe(null)).finally(()=>setLoading(false));
  }, []);
  return { me, loading };
}

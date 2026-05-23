import AppRouter from './app/AppRouter.jsx';
import { useEffect } from 'react';
import useAuthStore from './store/authStore.js';

export default function App() {
  const hydrate = useAuthStore((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);
  return <AppRouter />;
}

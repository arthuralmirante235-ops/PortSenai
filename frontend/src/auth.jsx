import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, guardarToken, obterToken } from './api.js';

const Contexto = createContext(null);
export const useAuth = () => useContext(Contexto);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(Boolean(obterToken()));

  const sair = useCallback(() => {
    guardarToken(null);
    setUsuario(null);
  }, []);

  useEffect(() => {
    if (!obterToken()) return;
    api.get('/auth/me')
      .then((r) => setUsuario(r.usuario))
      .catch(() => guardarToken(null))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(() => {
    window.addEventListener('sessao-expirada', sair);
    return () => window.removeEventListener('sessao-expirada', sair);
  }, [sair]);

  async function entrar(email, senha) {
    const r = await api.post('/auth/login', { email, senha });
    guardarToken(r.token);
    setUsuario(r.usuario);
    return r.usuario;
  }

  const ehEditor = usuario?.permissao === 'editor';
  return <Contexto.Provider value={{ usuario, ehEditor, carregando, entrar, sair }}>{children}</Contexto.Provider>;
}

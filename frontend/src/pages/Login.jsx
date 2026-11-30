import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Login() {
  const { usuario, entrar } = useAuth();
  const navegar = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to={usuario.permissao === 'editor' ? '/editor' : '/'} replace />;

  async function enviar(e) {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setErro('Informe um e-mail válido.');
    if (!senha) return setErro('Informe a senha.');
    setErro('');
    setEnviando(true);
    try {
      const u = await entrar(email.trim(), senha);
      navegar(u.permissao === 'editor' ? '/editor' : '/', { replace: true });
    } catch (err) {
      setErro(err.message);
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main className="login">
      <form onSubmit={enviar} noValidate>
        <h1>PortSenai</h1>
        <p>Entre para acessar o painel do editor.</p>
        <label>E-mail<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" autoFocus /></label>
        <label>Senha<input type="password" value={senha} onChange={(e) => setSenha(e.target.value)} autoComplete="current-password" /></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button className="btn primario" disabled={enviando}>{enviando ? 'Entrando…' : 'Entrar'}</button>
        <Link to="/">Voltar para a página inicial</Link>
      </form>
    </main>
  );
}

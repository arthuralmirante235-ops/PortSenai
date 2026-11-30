import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useCarregar, Estado, Confirmar } from '../ui.jsx';

export default function Usuarios() {
  const { usuario: eu } = useAuth();
  const { dados, recarregar, ...estado } = useCarregar(() => api.get('/usuarios'));
  const vazio = { nome: '', email: '', senha: '', permissao: 'leitor' };
  const [form, setForm] = useState(vazio);
  const [excluir, setExcluir] = useState(null);
  const [msg, setMsg] = useState({ texto: '', erro: false });
  const aviso = (texto, erro = false) => setMsg({ texto, erro });

  async function criar(e) {
    e.preventDefault();
    if (form.nome.trim().length < 2) return aviso('Informe o nome.', true);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return aviso('Informe um e-mail válido.', true);
    if (form.senha.length < 8) return aviso('A senha deve ter pelo menos 8 caracteres.', true);
    try { await api.post('/usuarios', form); setForm(vazio); aviso('Usuário criado.'); await recarregar(); }
    catch (err) { aviso(err.message, true); }
  }

  async function mudarPermissao(u, permissao) {
    try { await api.put(`/usuarios/${u.id}`, { nome: u.nome, email: u.email, permissao }); aviso('Permissão atualizada.'); await recarregar(); }
    catch (err) { aviso(err.message, true); }
  }

  async function apagar() {
    const u = excluir; setExcluir(null);
    try { await api.del(`/usuarios/${u.id}`); aviso('Usuário excluído.'); await recarregar(); } catch (err) { aviso(err.message, true); }
  }

  return (
    <>
      <h1>Usuários</h1>
      <p className="texto">Somente editores criam contas. Leitores podem entrar, mas não editam nada.</p>
      <form className="formulario linha" onSubmit={criar} noValidate>
        <label>Nome<input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} /></label>
        <label>E-mail<input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label>Senha<input type="password" value={form.senha} onChange={(e) => setForm({ ...form, senha: e.target.value })} autoComplete="new-password" /></label>
        <label>Permissão
          <select value={form.permissao} onChange={(e) => setForm({ ...form, permissao: e.target.value })}><option value="leitor">Leitor</option><option value="editor">Editor</option></select>
        </label>
        <button className="btn primario">Criar usuário</button>
      </form>
      {msg.texto && <p className={msg.erro ? 'erro' : 'aviso'} role={msg.erro ? 'alert' : 'status'}>{msg.texto}</p>}
      <Estado {...estado} recarregar={recarregar}>
        {dados && (
          <ul className="lista">
            {dados.map((u) => (
              <li key={u.id}>
                <span><strong>{u.nome}</strong> <small>{u.email}{u.id === eu.id ? ' · você' : ''}</small></span>
                <span className="acoes">
                  <select aria-label={`Permissão de ${u.nome}`} value={u.permissao} disabled={u.id === eu.id} onChange={(e) => mudarPermissao(u, e.target.value)}>
                    <option value="leitor">Leitor</option><option value="editor">Editor</option>
                  </select>
                  <button className="btn perigo" disabled={u.id === eu.id} onClick={() => setExcluir(u)}>Excluir</button>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Estado>
      {excluir && <Confirmar titulo="Excluir usuário?" texto={`A conta de ${excluir.nome} será removida e o acesso dela termina imediatamente.`} onCancelar={() => setExcluir(null)} onConfirmar={apagar} />}
    </>
  );
}

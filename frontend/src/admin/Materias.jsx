import { useState } from 'react';
import { api } from '../api.js';
import { useCarregar, Estado, Vazio, Confirmar } from '../ui.jsx';

function Gerenciador({ titulo, itens, categorias, tipo, recarregar }) {
  const ehMateria = tipo === 'materias';
  const vazio = ehMateria ? { nome: '', instituicao: 'SENAI', categoria_id: '' } : { nome: '', descricao: '' };
  const [form, setForm] = useState(vazio);
  const [editando, setEditando] = useState(null);
  const [excluir, setExcluir] = useState(null);
  const [msg, setMsg] = useState({ texto: '', erro: false });

  const aviso = (texto, erro = false) => setMsg({ texto, erro });

  async function salvar(e) {
    e.preventDefault();
    if (form.nome.trim().length < 2) return aviso('O nome precisa ter pelo menos 2 caracteres.', true);
    try {
      if (editando) await api.put(`/${tipo}/${editando}`, form); else await api.post(`/${tipo}`, form);
      aviso(editando ? 'Alterações salvas.' : 'Cadastrado com sucesso.');
      setForm(vazio); setEditando(null);
      await recarregar();
    } catch (err) { aviso(err.message, true); }
  }

  async function apagar() {
    const item = excluir; setExcluir(null);
    try { await api.del(`/${tipo}/${item.id}`); aviso('Excluído.'); await recarregar(); } catch (err) { aviso(err.message, true); }
  }

  function editar(i) {
    setEditando(i.id);
    setForm(ehMateria ? { nome: i.nome, instituicao: i.instituicao, categoria_id: i.categoria_id ? String(i.categoria_id) : '' } : { nome: i.nome, descricao: i.descricao });
    setMsg({ texto: '', erro: false });
  }

  return (
    <section>
      <h2>{titulo}</h2>
      <form className="formulario linha" onSubmit={salvar} noValidate>
        <label>Nome<input value={form.nome} onChange={(e) => setForm({ ...form, nome: e.target.value })} maxLength={100} /></label>
        {ehMateria ? (
          <>
            <label>Instituição
              <select value={form.instituicao} onChange={(e) => setForm({ ...form, instituicao: e.target.value })}><option>SESI</option><option>SENAI</option></select>
            </label>
            <label>Categoria
              <select value={form.categoria_id} onChange={(e) => setForm({ ...form, categoria_id: e.target.value })}>
                <option value="">Sem categoria</option>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
              </select>
            </label>
          </>
        ) : (
          <label>Descrição<input value={form.descricao} onChange={(e) => setForm({ ...form, descricao: e.target.value })} maxLength={300} /></label>
        )}
        <div className="acoes">
          {editando && <button type="button" className="btn" onClick={() => { setEditando(null); setForm(vazio); }}>Cancelar</button>}
          <button className="btn primario">{editando ? 'Salvar alterações' : 'Adicionar'}</button>
        </div>
      </form>
      {msg.texto && <p className={msg.erro ? 'erro' : 'aviso'} role={msg.erro ? 'alert' : 'status'}>{msg.texto}</p>}
      {itens.length === 0 ? <Vazio>Nada cadastrado ainda.</Vazio> : (
        <ul className="lista">
          {itens.map((i) => (
            <li key={i.id}>
              <span><strong>{i.nome}</strong>{ehMateria && <small> {i.instituicao}{i.categoria_nome ? ` · ${i.categoria_nome}` : ''} · {i.total_conteudos} conteúdo(s)</small>}</span>
              <span className="acoes">
                <button className="btn" onClick={() => editar(i)}>Editar</button>
                <button className="btn perigo" onClick={() => setExcluir(i)}>Excluir</button>
              </span>
            </li>
          ))}
        </ul>
      )}
      {excluir && (
        <Confirmar
          titulo={`Excluir ${ehMateria ? 'matéria' : 'categoria'}?`}
          texto={ehMateria ? `“${excluir.nome}” será excluída. Se ainda tiver conteúdos, a exclusão será bloqueada.` : `“${excluir.nome}” será excluída. As matérias dela ficam sem categoria.`}
          onCancelar={() => setExcluir(null)} onConfirmar={apagar}
        />
      )}
    </section>
  );
}

export default function AdminMaterias() {
  const { dados, recarregar, ...estado } = useCarregar(async () => {
    const [materias, categorias] = await Promise.all([api.get('/materias'), api.get('/categorias')]);
    return { materias, categorias };
  });
  return (
    <>
      <h1>Matérias e categorias</h1>
      <Estado {...estado} recarregar={recarregar}>
        {dados && (
          <>
            <Gerenciador titulo="Matérias" tipo="materias" itens={dados.materias} categorias={dados.categorias} recarregar={recarregar} />
            <Gerenciador titulo="Categorias" tipo="categorias" itens={dados.categorias} recarregar={recarregar} />
          </>
        )}
      </Estado>
    </>
  );
}

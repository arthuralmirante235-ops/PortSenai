import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useCarregar, Estado, Vazio, Confirmar, dataBr } from '../ui.jsx';

export default function Conteudos() {
  const { dados, recarregar, ...estado } = useCarregar(() => api.get('/conteudos?todos=1'));
  const [excluir, setExcluir] = useState(null);
  const [aviso, setAviso] = useState('');

  async function acao(fn, msg) {
    setAviso('');
    try { await fn(); setAviso(msg); await recarregar(); } catch (e) { setAviso(e.message); }
  }

  return (
    <>
      <div className="titulo-secao">
        <h1>Conteúdos</h1>
        <Link className="btn primario" to="/editor/conteudos/novo">Adicionar conteúdo</Link>
      </div>
      {aviso && <p className="aviso" role="status">{aviso}</p>}
      <Estado {...estado} recarregar={recarregar}>
        {dados && (dados.length === 0 ? <Vazio>Nenhum conteúdo ainda. Comece adicionando o primeiro.</Vazio> : (
          <div className="tabela-rolavel">
            <table>
              <thead><tr><th>Título</th><th>Matéria</th><th>Situação</th><th>Criado em</th><th>Ações</th></tr></thead>
              <tbody>
                {dados.map((c) => (
                  <tr key={c.id}>
                    <td><Link to={`/conteudo/${c.id}`}>{c.titulo}</Link></td>
                    <td>{c.instituicao} · {c.materia_nome}</td>
                    <td><span className={`situacao ${c.publicado ? 'on' : ''}`}>{c.publicado ? 'Publicado' : 'Rascunho'}</span></td>
                    <td>{dataBr(c.criado_em)}</td>
                    <td className="acoes">
                      <Link className="btn" to={`/editor/conteudos/${c.id}`}>Editar</Link>
                      <button className="btn" onClick={() => acao(() => api.patch(`/conteudos/${c.id}/publicacao`, { publicado: !c.publicado }), c.publicado ? 'Conteúdo despublicado.' : 'Conteúdo publicado.')}>
                        {c.publicado ? 'Despublicar' : 'Publicar'}
                      </button>
                      <button className="btn perigo" onClick={() => setExcluir(c)}>Excluir</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </Estado>
      {excluir && (
        <Confirmar
          titulo="Excluir conteúdo?"
          texto={`“${excluir.titulo}” e todas as suas imagens serão apagados. Esta ação não pode ser desfeita.`}
          onCancelar={() => setExcluir(null)}
          onConfirmar={() => { const c = excluir; setExcluir(null); acao(() => api.del(`/conteudos/${c.id}`), 'Conteúdo excluído.'); }}
        />
      )}
    </>
  );
}

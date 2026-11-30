import { Link, useParams } from 'react-router-dom';
import { api, urlImagem } from '../api.js';
import { useCarregar, Estado, dataBr } from '../ui.jsx';

function Bloco({ titulo, texto }) {
  if (!texto) return null;
  return (
    <section>
      <h2>{titulo}</h2>
      <p className="texto corrido">{texto}</p>
    </section>
  );
}

export default function ConteudoDetalhe() {
  const { id } = useParams();
  const { dados: c, ...estado } = useCarregar(() => api.get(`/conteudos/${id}`), [id]);
  return (
    <main className="pagina estreita">
      <Estado {...estado}>
        {c && (
          <article>
            <Link to={`/materia/${c.materia_id}`} className="voltar">Voltar para {c.materia_nome}</Link>
            <small className={`selo ${c.instituicao.toLowerCase()}`}>{c.instituicao} · {c.materia_nome} · {dataBr(c.criado_em)}</small>
            <h1>{c.titulo} {!c.publicado && <span className="rascunho">Rascunho</span>}</h1>
            <Bloco titulo="Descrição" texto={c.descricao} />
            <Bloco titulo="Atividades realizadas" texto={c.atividades} />
            <Bloco titulo="Reflexões sobre o aprendizado" texto={c.reflexao} />
            {c.imagens.length > 0 && (
              <section>
                <h2>Evidências</h2>
                <div className="galeria">
                  {c.imagens.map((i) => (
                    <a key={i.id} href={urlImagem(i.arquivo)} target="_blank" rel="noreferrer">
                      <img src={urlImagem(i.arquivo)} alt={`Evidência de ${c.titulo}`} loading="lazy" />
                    </a>
                  ))}
                </div>
              </section>
            )}
          </article>
        )}
      </Estado>
    </main>
  );
}

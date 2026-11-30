import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useCarregar, Estado, Vazio } from '../ui.jsx';
import { CartaoConteudo } from './Home.jsx';

export default function MateriaPagina() {
  const { id } = useParams();
  const { dados, ...estado } = useCarregar(async () => {
    const [materia, conteudos] = await Promise.all([api.get(`/materias/${id}`), api.get(`/conteudos?materia_id=${id}`)]);
    return { materia, conteudos };
  }, [id]);

  return (
    <main className="pagina">
      <Estado {...estado}>
        {dados && (
          <>
            <Link to={`/instituicao/${dados.materia.instituicao}`} className="voltar">Voltar para as matérias</Link>
            <h1>{dados.materia.nome}</h1>
            <p className="texto">
              {dados.materia.instituicao}{dados.materia.categoria_nome ? ` · ${dados.materia.categoria_nome}` : ''}. Atividades, reflexões e evidências desta matéria.
            </p>
            <h2>Conteúdos</h2>
            {dados.conteudos.length === 0 ? <Vazio>Nenhum conteúdo publicado nesta matéria ainda.</Vazio> : (
              <div className="grade">{dados.conteudos.map((c) => <CartaoConteudo key={c.id} c={c} />)}</div>
            )}
          </>
        )}
      </Estado>
    </main>
  );
}

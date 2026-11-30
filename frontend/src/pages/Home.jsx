import { Link } from 'react-router-dom';
import { api, urlImagem } from '../api.js';
import { useAuth } from '../auth.jsx';
import { useCarregar, Estado, Vazio, resumo } from '../ui.jsx';

export default function Home() {
  const { ehEditor } = useAuth();
  const { dados, ...estado } = useCarregar(async () => {
    const [aluno, categorias, conteudos] = await Promise.all([
      api.get('/aluno'), api.get('/categorias'), api.get('/conteudos'),
    ]);
    return { aluno, categorias, conteudos };
  });

  return (
    <main className="pagina">
      <Estado {...estado}>
        {dados && (
          <>
            <section className="heroi">
              {dados.aluno.foto && <img className="retrato" src={urlImagem(dados.aluno.foto)} alt={`Foto de ${dados.aluno.nome}`} />}
              <div>
                {dados.aluno.nome ? (
                  <>
                    <h1>Olá, eu sou {dados.aluno.nome}.</h1>
                    {dados.aluno.apresentacao && <p className="texto">{dados.aluno.apresentacao}</p>}
                    <ul className="dados">
                      {dados.aluno.curso && <li>{dados.aluno.curso}</li>}
                      {dados.aluno.turma && <li>Turma {dados.aluno.turma}</li>}
                      {dados.aluno.email && <li><a href={`mailto:${dados.aluno.email}`}>{dados.aluno.email}</a></li>}
                    </ul>
                  </>
                ) : (
                  <>
                    <h1>Portfólio em construção</h1>
                    <p className="texto">O perfil do aluno ainda não foi preenchido.</p>
                  </>
                )}
                <Link className="discreto" to={ehEditor ? '/editor' : '/login'}>Acessar área de editor</Link>
              </div>
            </section>

            <section>
              <div className="titulo-secao">
                <h2>Minhas matérias</h2>
                <Link to="/selecao">Escolher SESI ou SENAI</Link>
              </div>
              {dados.categorias.length === 0 ? <Vazio>Nenhuma categoria cadastrada ainda.</Vazio> : (
                <div className="grade">
                  {dados.categorias.map((c) => (
                    <Link key={c.id} to="/selecao" className="cartao">
                      <h3>{c.nome}</h3>
                      {c.descricao && <p>{c.descricao}</p>}
                      <small>{c.total_materias} matéria(s) · {c.total_publicados} conteúdo(s)</small>
                    </Link>
                  ))}
                </div>
              )}
            </section>

            <section>
              <div className="titulo-secao"><h2>Conteúdos publicados</h2></div>
              {dados.conteudos.length === 0 ? <Vazio>Nenhum conteúdo publicado ainda.</Vazio> : (
                <div className="grade">
                  {dados.conteudos.slice(0, 6).map((c) => <CartaoConteudo key={c.id} c={c} />)}
                </div>
              )}
            </section>
          </>
        )}
      </Estado>
    </main>
  );
}

export function CartaoConteudo({ c }) {
  return (
    <Link to={`/conteudo/${c.id}`} className="cartao com-imagem">
      {c.capa ? <img src={urlImagem(c.capa)} alt="" loading="lazy" /> : <div className="sem-imagem" aria-hidden="true" />}
      <div className="corpo">
        <small className={`selo ${c.instituicao.toLowerCase()}`}>{c.instituicao} · {c.materia_nome}</small>
        <h3>{c.titulo}</h3>
        {c.descricao && <p>{resumo(c.descricao)}</p>}
      </div>
    </Link>
  );
}

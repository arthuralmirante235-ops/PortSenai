import { Link, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useCarregar, Estado, Vazio } from '../ui.jsx';

export default function Materias() {
  const inst = (useParams().inst || '').toUpperCase();
  const valida = inst === 'SESI' || inst === 'SENAI';
  const { dados, ...estado } = useCarregar(() => (valida ? api.get(`/materias?instituicao=${inst}`) : Promise.resolve([])), [inst]);

  if (!valida) return <main className="pagina estreita"><h1>Instituição não encontrada</h1><Link to="/selecao">Voltar</Link></main>;
  return (
    <main className="pagina">
      <Link to="/selecao" className="voltar">Voltar</Link>
      <h1>Matérias do {inst}</h1>
      <Estado {...estado}>
        {dados && (dados.length === 0 ? <Vazio>Nenhuma matéria cadastrada no {inst} ainda.</Vazio> : (
          <div className="grade">
            {dados.map((m) => (
              <Link key={m.id} to={`/materia/${m.id}`} className={`cartao materia ${inst.toLowerCase()}`}>
                <h3>{m.nome}</h3>
                {m.categoria_nome && <p>{m.categoria_nome}</p>}
                <small>{m.total_publicados} conteúdo(s) publicados</small>
              </Link>
            ))}
          </div>
        ))}
      </Estado>
    </main>
  );
}

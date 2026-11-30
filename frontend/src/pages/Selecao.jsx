import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useCarregar, Estado } from '../ui.jsx';

export default function Selecao() {
  const { dados, ...estado } = useCarregar(() => api.get('/materias'));
  const total = (inst, campo) => (dados || []).filter((m) => m.instituicao === inst).reduce((s, m) => s + (campo ? m[campo] : 1), 0);

  return (
    <main className="selecao">
      <h1 className="so-leitor-de-tela">Escolha uma instituição</h1>
      <Estado {...estado}>
        {['SESI', 'SENAI'].map((inst) => (
          <Link key={inst} to={`/instituicao/${inst}`} className={`painel ${inst.toLowerCase()}`}>
            <span className="sigla">{inst}</span>
            <span>Acesse os conteúdos do {inst}</span>
            <small>{total(inst)} matéria(s) · {total(inst, 'total_publicados')} conteúdo(s) publicados</small>
          </Link>
        ))}
      </Estado>
    </main>
  );
}

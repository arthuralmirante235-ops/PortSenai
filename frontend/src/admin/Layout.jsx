import { NavLink, Navigate, Outlet, Link } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

const itens = [
  ['/editor', 'Painel inicial', true],
  ['/editor/conteudos', 'Conteúdos'],
  ['/editor/materias', 'Matérias'],
  ['/editor/imagens', 'Imagens'],
  ['/editor/usuarios', 'Usuários'],
  ['/editor/perfil', 'Perfil do aluno'],
];

export default function Layout() {
  const { usuario, ehEditor, carregando, sair } = useAuth();
  if (carregando) return <p className="estado" role="status">Carregando…</p>;
  if (!usuario) return <Navigate to="/login" replace />;
  if (!ehEditor) {
    return (
      <main className="pagina estreita">
        <h1>Acesso restrito</h1>
        <p>Sua conta é de leitor e não pode editar o portfólio.</p>
        <p><Link to="/">Voltar ao site</Link> · <button className="link" onClick={sair}>Sair</button></p>
      </main>
    );
  }
  return (
    <div className="admin">
      <aside>
        <Link to="/" className="marca">PortSenai</Link>
        <nav aria-label="Painel do editor">
          {itens.map(([to, nome, end]) => <NavLink key={to} to={to} end={end}>{nome}</NavLink>)}
          <button className="link" onClick={sair}>Sair</button>
        </nav>
      </aside>
      <main className="admin-conteudo"><Outlet /></main>
    </div>
  );
}

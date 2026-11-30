import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth.jsx';

export default function Publico() {
  const { usuario, ehEditor, sair } = useAuth();
  return (
    <>
      <header className="topo">
        <Link to="/" className="marca">PortSenai</Link>
        <nav aria-label="Principal">
          <NavLink to="/" end>Início</NavLink>
          <NavLink to="/instituicao/SESI">SESI</NavLink>
          <NavLink to="/instituicao/SENAI">SENAI</NavLink>
          {ehEditor && <NavLink to="/editor">Editor</NavLink>}
          {usuario ? <button className="link" onClick={sair}>Sair</button> : <NavLink to="/login" className="entrar">Entrar</NavLink>}
        </nav>
      </header>
      <Outlet />
      <footer className="rodape">PortSenai · Aprender. Evoluir. Conquistar.</footer>
    </>
  );
}

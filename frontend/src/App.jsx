import { Routes, Route, Link } from 'react-router-dom';
import Publico from './pages/Publico.jsx';
import Home from './pages/Home.jsx';
import Selecao from './pages/Selecao.jsx';
import Materias from './pages/Materias.jsx';
import MateriaPagina from './pages/MateriaPagina.jsx';
import ConteudoDetalhe from './pages/ConteudoDetalhe.jsx';
import Login from './pages/Login.jsx';
import Layout from './admin/Layout.jsx';
import Inicio from './admin/Inicio.jsx';
import Conteudos from './admin/Conteudos.jsx';
import ConteudoForm from './admin/ConteudoForm.jsx';
import AdminMaterias from './admin/Materias.jsx';
import Imagens from './admin/Imagens.jsx';
import Usuarios from './admin/Usuarios.jsx';
import Perfil from './admin/Perfil.jsx';

function NaoEncontrada() {
  return (
    <main className="pagina estreita">
      <h1>Página não encontrada</h1>
      <p><Link to="/">Voltar para o início</Link></p>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route element={<Publico />}>
        <Route index element={<Home />} />
        <Route path="selecao" element={<Selecao />} />
        <Route path="instituicao/:inst" element={<Materias />} />
        <Route path="materia/:id" element={<MateriaPagina />} />
        <Route path="conteudo/:id" element={<ConteudoDetalhe />} />
      </Route>
      <Route path="login" element={<Login />} />
      <Route path="editor" element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="conteudos" element={<Conteudos />} />
        <Route path="conteudos/novo" element={<ConteudoForm />} />
        <Route path="conteudos/:id" element={<ConteudoForm />} />
        <Route path="materias" element={<AdminMaterias />} />
        <Route path="imagens" element={<Imagens />} />
        <Route path="usuarios" element={<Usuarios />} />
        <Route path="perfil" element={<Perfil />} />
      </Route>
      <Route path="*" element={<NaoEncontrada />} />
    </Routes>
  );
}

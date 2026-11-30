import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useCarregar, Estado } from '../ui.jsx';

export default function Inicio() {
  const { dados, ...estado } = useCarregar(async () => {
    const [conteudos, materias, imagens] = await Promise.all([
      api.get('/conteudos?todos=1'), api.get('/materias'), api.get('/imagens'),
    ]);
    return {
      conteudos: conteudos.length,
      rascunhos: conteudos.filter((c) => !c.publicado).length,
      materias: materias.length,
      imagens: imagens.length,
    };
  });
  return (
    <>
      <h1>Painel do editor</h1>
      <p className="texto">Gerencie o conteúdo do seu portfólio.</p>
      <Estado {...estado}>
        {dados && (
          <div className="grade">
            <Link to="/editor/conteudos/novo" className="cartao acao"><h3>Adicionar conteúdo</h3><p>Cadastre uma nova atividade ou reflexão.</p></Link>
            <Link to="/editor/conteudos" className="cartao acao"><h3>Conteúdos</h3><p>{dados.conteudos} no total, {dados.rascunhos} em rascunho. Edite, publique ou exclua.</p></Link>
            <Link to="/editor/materias" className="cartao acao"><h3>Matérias</h3><p>{dados.materias} cadastrada(s), organizadas por instituição e categoria.</p></Link>
            <Link to="/editor/imagens" className="cartao acao"><h3>Imagens</h3><p>{dados.imagens} enviada(s). Adicione ou remova evidências.</p></Link>
          </div>
        )}
      </Estado>
    </>
  );
}
